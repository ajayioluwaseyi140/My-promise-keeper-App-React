import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { storeContext } from "../context/storeContext";
import Spinner from "../Layout/Spinner";
import { statusBadgeClasses, trackingLabel } from "../data/promiseTracking";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowLeft,
  FiArrowUpRight,
  FiAward,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiEdit2,
  FiHeart,
  FiImage,
  FiLogOut,
  FiMail,
  FiPhone,
  FiPlus,
  FiRotateCcw,
  FiTrash2,
  FiUser,
} from "react-icons/fi";

const initialProfile = {
  bio: "",
  fullName: "",
  phoneNumber: "",
  profileImage: "",
};

const BIO_LIMIT = 500;
const IMAGE_SIZE = 512;
const MAX_IMAGE_FILE = 10 * 1024 * 1024;

const bioStarters = [
  "I keep promises to…",
  "What matters most to me is…",
  "Right now I am working on…",
];

const levels = [
  { min: 0, name: "New promiser", tone: "from-slate-400 to-slate-500" },
  { min: 1, name: "Promise maker", tone: "from-cyan-400 to-sky-500" },
  { min: 5, name: "Steady keeper", tone: "from-emerald-400 to-teal-500" },
  { min: 15, name: "Trusted keeper", tone: "from-violet-500 to-fuchsia-500" },
  { min: 30, name: "Master keeper", tone: "from-amber-400 to-orange-500" },
];

const labelCls = "block text-xs font-semibold text-slate-600";
const fieldWrap =
  "mt-2 flex h-12 items-center gap-3 rounded-xl border bg-white px-3.5 text-slate-400 transition focus-within:ring-4";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";
const glass = "bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-md";
const pillBtn =
  "inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white";

const animationStyles = `
@keyframes pf-fade-up {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@keyframes pf-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes pf-shimmer {
  to { background-position: 200% center; }
}
.pf-fade-up { animation: pf-fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pf-float { animation: pf-float 9s ease-in-out infinite; }
.pf-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: pf-shimmer 6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .pf-fade-up, .pf-float, .pf-shimmer { animation: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "linear-gradient(to bottom left, black, transparent 70%)",
  WebkitMaskImage: "linear-gradient(to bottom left, black, transparent 70%)",
};

function pickFields(source) {
  return {
    fullName: source?.fullName ?? "",
    bio: source?.bio ?? "",
    phoneNumber: source?.phoneNumber ?? "",
    profileImage: source?.profileImage ?? "",
  };
}

function initialsOf(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

// Reads a picked photo, crops it to a centred square and shrinks it so it
// stays light to save and to load.
function prepareImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.onload = () => {
      const original = reader.result;
      const image = new Image();
      image.onerror = () => resolve(original);
      image.onload = () => {
        try {
          const side = Math.min(image.width, image.height);
          const size = Math.max(1, Math.min(side, IMAGE_SIZE));
          const sx = (image.width - side) / 2;
          const sy = (image.height - side) / 2;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d");
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, size, size);
          context.drawImage(image, sx, sy, side, side, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        } catch {
          resolve(original);
        }
      };
      image.src = original;
    };
    reader.readAsDataURL(file);
  });
}

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="pf-float absolute -left-32 -top-32 size-[30rem] rounded-full bg-violet-600/30 blur-3xl" />
      <div
        className="pf-float absolute -right-24 top-40 size-[26rem] rounded-full bg-fuchsia-600/20 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="pf-float absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-cyan-500/15 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}

function ModalShell({ title, subtitle, icon, onClose, children }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") closeRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end p-4 sm:place-items-center">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-950/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="pf-fade-up relative w-full max-w-md rounded-3xl bg-slate-900 p-6 shadow-2xl shadow-black/60 ring-1 ring-white/15"
      >
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-xl text-white shadow-lg shadow-amber-500/40">
            {icon}
          </span>
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="mb-0 text-lg font-bold text-white sm:text-xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mb-0 mt-1 text-sm leading-6 text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

function StrengthRing({ value }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center"
      role="progressbar"
      aria-label="Profile completeness"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-fuchsia-500/25 blur-xl"
      />
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90">
        <defs>
          <linearGradient id="profile-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="55%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="10"
          className="stroke-white/10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke="url(#profile-ring)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      <div className="absolute text-center">
        <strong className="block text-xl font-bold leading-none text-white">
          {value}%
        </strong>
        <span className="text-[9px] font-medium uppercase tracking-widest text-slate-400">
          done
        </span>
      </div>
    </div>
  );
}

function Profile() {
  const { apiUrl, token, userEmail, promises = [] } = useContext(storeContext);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const imageInput = useRef(null);
  const formRef = useRef(null);

  const isDirty =
    JSON.stringify(pickFields(profile)) !==
    JSON.stringify(pickFields(savedProfile));

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await fetch(`${apiUrl}/profile/single`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (response.ok) {
          const loaded = {
            ...initialProfile,
            ...data.profile,
            fullName: data.profile?.fullName ?? "",
            bio: data.profile?.bio ?? "",
            phoneNumber: data.profile?.phoneNumber ?? "",
            profileImage: data.profile?.profileImage ?? "",
          };
          setProfile(loaded);
          setSavedProfile(pickFields(loaded));
        } else if (response.status === 404) {
          toast.error(data.message || "No profile was found for this account.");
        } else {
          throw new Error(data.message || "Could not load your profile.");
        }
      } catch (error) {
        toast.error(error.message || "Could not load your profile.");
      } finally {
        setIsLoading(false);
      }
    };

    getProfile();
  }, [apiUrl, token]);

  // Warns before closing the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return undefined;
    function onBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Ctrl+S or Cmd+S saves the profile.
  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateField = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleImageFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_FILE) {
      toast.error("Please choose an image smaller than 10 MB.");
      return;
    }

    setIsProcessingImage(true);
    try {
      const dataUrl = await prepareImage(file);
      setProfile((current) => ({ ...current, profileImage: dataUrl }));
    } catch (error) {
      toast.error(error.message || "Could not read that image.");
    } finally {
      setIsProcessingImage(false);
    }
  };

  const previewImage = (event) => {
    handleImageFile(event.target.files?.[0]);
    // Lets the same file be picked again after removing it.
    event.target.value = "";
  };

  const removeImage = () => {
    setProfile((current) => ({ ...current, profileImage: "" }));
  };

  const resetChanges = () => {
    setProfile((current) => ({ ...current, ...savedProfile }));
    setNameTouched(false);
  };

  const addBioStarter = (starter) => {
    setProfile((current) => {
      const next = current.bio.trim()
        ? `${current.bio.trim()} ${starter}`
        : starter;
      return { ...current, bio: next.slice(0, BIO_LIMIT) };
    });
    document.getElementById("profile-bio")?.focus();
  };

  const guardLeave = (event) => {
    if (isDirty) {
      event.preventDefault();
      setLeaveOpen(true);
    }
  };

  const copyEmail = () => {
    if (!userEmail) return;
    if (!navigator.clipboard?.writeText) {
      toast.error("Copying is not supported in this browser.");
      return;
    }
    navigator.clipboard
      .writeText(userEmail)
      .then(() => toast.success("Email address copied."))
      .catch(() => toast.error("Could not copy the email address."));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    if (!profile.fullName.trim()) {
      setNameTouched(true);
      document.getElementById("profile-fullname")?.focus();
      toast.error("Full name is required.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`${apiUrl}/profile/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          bio: profile.bio,
          phoneNumber: profile.phoneNumber,
          profileImage: profile.profileImage,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update your profile.");
      if (data.profile) {
        setProfile((current) => ({ ...current, ...data.profile }));
      }
      setSavedProfile(pickFields({ ...profile, ...(data.profile || {}) }));
      toast.success(data.message || "Profile updated successfully.");
    } catch (error) {
      toast.error(error.message || "Could not update your profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <Spinner />;

  const activeCount = promises.filter((promise) =>
    ["PENDING", "IN_PROGRESS"].includes(promise.status),
  ).length;
  const fulfilledCount = promises.filter(
    (promise) => promise.status === "FULFILLED",
  ).length;
  const occurrenceKept = promises.reduce(
    (sum, promise) => sum + Number(promise.fulfilledCount ?? 0),
    0,
  );
  const totalKept = fulfilledCount + occurrenceKept;

  // Keeper level, based on every promise and occurrence you have kept.
  const levelIndex = levels.reduce(
    (found, level, index) => (totalKept >= level.min ? index : found),
    0,
  );
  const level = levels[levelIndex];
  const nextLevel = levels[levelIndex + 1] || null;
  const levelProgress = nextLevel
    ? Math.round(
        ((totalKept - level.min) / (nextLevel.min - level.min)) * 100,
      )
    : 100;

  // The three most recent promises.
  const latestPromises = (() => {
    const copy = [...promises];
    const hasDates = copy.some((promise) => promise.createdAt);
    if (hasDates) {
      copy.sort(
        (first, second) =>
          new Date(second.createdAt || 0) - new Date(first.createdAt || 0),
      );
    } else {
      copy.reverse();
    }
    return copy.slice(0, 3);
  })();

  const checklist = [
    { label: "Full name", done: Boolean(profile.fullName.trim()) },
    { label: "Profile photo", done: Boolean(profile.profileImage) },
    { label: "Phone number", done: Boolean(profile.phoneNumber.trim()) },
    { label: "Short bio", done: Boolean(profile.bio.trim()) },
  ];
  const completeness = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100,
  );

  const bioLength = profile.bio.length;
  const bioNearLimit = bioLength >= BIO_LIMIT * 0.9;
  const displayName = profile.fullName.trim();
  const nameInvalid = nameTouched && !displayName;
  const photoChanged = profile.profileImage !== savedProfile.profileImage;

  return (
    <main className="relative min-h-[65vh] overflow-x-clip bg-slate-950 px-4 py-6 text-slate-200 sm:px-6 sm:py-10 lg:px-8">
      <style>{animationStyles}</style>
      <Backdrop />

      <div className="relative mx-auto max-w-6xl">
        <Link
          to="/"
          onClick={guardLeave}
          className={`pf-fade-up mb-5 ${pillBtn} ${focusRing}`}
        >
          <FiArrowLeft aria-hidden="true" /> Back to my promises
        </Link>

        {/* Hero */}
        <header className="pf-fade-up relative mb-6 rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px">
          <div className="relative overflow-hidden rounded-[23px] bg-slate-950/85 px-6 py-8 backdrop-blur-xl sm:px-10 sm:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={dotGridStyle}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl"
            />
            <FiUser
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-3 size-40 rotate-12 text-white/[0.04] sm:size-52"
            />
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                <FiHeart aria-hidden="true" /> The person behind the promises
              </span>
              <h1 className="mb-0 mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
                Your <span className="pf-shimmer">profile</span>
              </h1>
              <p className="mb-0 mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Share a little about yourself as the promiser. Your profile
                brings the person behind each commitment into focus.
              </p>
            </div>
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-8">
          {/* Left: how you appear */}
          <div className="space-y-6">
            {/* Identity card */}
            <section
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                handleImageFile(event.dataTransfer.files?.[0]);
              }}
              aria-label="How you appear"
              className={`${glass} pf-fade-up relative overflow-hidden rounded-3xl p-6 text-center transition sm:p-7 ${
                dragActive ? "ring-2 ring-fuchsia-300/70" : ""
              }`}
              style={{ animationDelay: "80ms" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl"
              />

              <div className="relative mx-auto w-fit">
                <div className="rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 p-[3px] shadow-xl shadow-fuchsia-500/30">
                  <div className="relative grid size-32 place-items-center overflow-hidden rounded-full bg-slate-900 text-4xl font-bold text-violet-200 sm:size-36">
                    {profile.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt="Profile preview"
                        className="size-full object-cover"
                      />
                    ) : displayName ? (
                      <span aria-hidden="true">{initialsOf(displayName)}</span>
                    ) : (
                      <FiUser aria-hidden="true" />
                    )}
                    {isProcessingImage && (
                      <span className="absolute inset-0 grid place-items-center bg-slate-950/70 text-xs font-semibold text-white">
                        Preparing…
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => imageInput.current?.click()}
                  aria-label="Change profile photo"
                  className={`absolute bottom-1 right-1 grid size-10 place-items-center rounded-full border-2 border-slate-950 bg-gradient-to-br from-violet-500 to-fuchsia-500 text-base text-white shadow-lg shadow-fuchsia-500/40 transition hover:scale-110 ${focusRing}`}
                >
                  <FiCamera aria-hidden="true" />
                </button>
              </div>

              {photoChanged && (
                <p className="relative mx-auto mb-0 mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-400/30">
                  <FiAlertCircle aria-hidden="true" /> New photo, not saved yet
                </p>
              )}

              <h2 className="relative mb-0 mt-5 truncate text-xl font-bold text-white">
                {displayName || "Your name"}
              </h2>
              <span
                className={`relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-bold text-white shadow-md ${level.tone}`}
              >
                <FiAward aria-hidden="true" /> {level.name}
              </span>
              <p className="relative mb-0 mt-3 truncate text-xs text-slate-400">
                {userEmail || "Your sign-in email"}
              </p>
              <p
                className={`relative mx-auto mb-0 mt-4 line-clamp-3 max-w-xs text-sm leading-6 ${profile.bio.trim() ? "text-slate-300" : "text-slate-500"}`}
              >
                {profile.bio.trim() || "Your bio will appear here."}
              </p>

              <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
                <input
                  ref={imageInput}
                  type="file"
                  accept="image/*"
                  onChange={previewImage}
                  className="sr-only"
                  aria-label="Choose profile image"
                />
                <button
                  type="button"
                  onClick={() => imageInput.current?.click()}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
                >
                  <FiImage aria-hidden="true" /> Upload photo
                </button>
                {profile.profileImage && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <FiTrash2 aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
              <p className="relative mb-0 mt-3 text-[11px] text-slate-500">
                You can also drop a photo here. It is cropped to a square.
              </p>
            </section>

            {/* Keeper level */}
            <section
              aria-labelledby="keeper-level-title"
              className={`${glass} pf-fade-up rounded-3xl p-6 sm:p-7`}
              style={{ animationDelay: "120ms" }}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Keeper level
              </span>
              <div className="mt-1 flex items-center justify-between gap-3">
                <h2
                  id="keeper-level-title"
                  className="mb-0 text-lg font-bold text-white"
                >
                  {level.name}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
                  <FiCheckCircle aria-hidden="true" /> {totalKept} kept
                </span>
              </div>
              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Progress to the next level"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={levelProgress}
              >
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${level.tone}`}
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
              <p className="mb-0 mt-3 text-xs leading-5 text-slate-400">
                {nextLevel
                  ? `${nextLevel.min - totalKept} more kept ${nextLevel.min - totalKept === 1 ? "promise" : "promises"} to reach ${nextLevel.name}.`
                  : "You have reached the highest level. Well kept."}
              </p>
            </section>

            {/* Profile strength */}
            <section
              aria-labelledby="profile-strength-title"
              className={`${glass} pf-fade-up rounded-3xl p-6 sm:p-7`}
              style={{ animationDelay: "160ms" }}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                Profile strength
              </span>
              <h2
                id="profile-strength-title"
                className="mb-0 mt-1 text-lg font-bold text-white"
              >
                {completeness === 100
                  ? "Your profile is complete"
                  : "A little more to add"}
              </h2>
              <div className="mt-4 flex items-center gap-5">
                <StrengthRing value={completeness} />
                <ul className="m-0 min-w-0 flex-1 list-none space-y-2 p-0">
                  {checklist.map((item) => (
                    <li
                      key={item.label}
                      className={`flex items-center gap-2 text-xs ${item.done ? "text-slate-200" : "text-slate-500"}`}
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${
                          item.done
                            ? "bg-emerald-400 text-slate-950"
                            : "bg-white/10 text-slate-400"
                        }`}
                      >
                        {item.done ? (
                          <FiCheck aria-hidden="true" />
                        ) : (
                          <FiPlus aria-hidden="true" />
                        )}
                      </span>
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Latest promises */}
            <section
              aria-labelledby="latest-promises-title"
              className={`${glass} pf-fade-up rounded-3xl p-6 sm:p-7`}
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                    Your promises
                  </span>
                  <h2
                    id="latest-promises-title"
                    className="mb-0 mt-1 text-lg font-bold text-white"
                  >
                    Latest promises
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <FiClock aria-hidden="true" className="text-cyan-300" />
                  {activeCount} active
                </span>
              </div>

              {latestPromises.length ? (
                <ul className="m-0 mt-4 list-none space-y-2 p-0">
                  {latestPromises.map((promise, index) => {
                    const id = promise.promiseId ?? promise.id;
                    return (
                      <li key={id ?? `${promise.title}-${index}`}>
                        <Link
                          to={id != null ? `/promise/${id}` : "/"}
                          onClick={guardLeave}
                          className={`group flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3.5 py-3 ring-1 ring-white/10 transition hover:bg-white/10 ${focusRing}`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-white">
                              {promise.title || "Untitled promise"}
                            </span>
                            <span
                              className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClasses[promise.status] || statusBadgeClasses.PENDING}`}
                            >
                              {trackingLabel(promise.status)}
                            </span>
                          </span>
                          <FiArrowUpRight
                            aria-hidden="true"
                            className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mb-0 mt-4 rounded-xl border border-dashed border-white/20 px-4 py-5 text-center text-xs text-slate-400">
                  You have not made a promise yet. Your first one will show up
                  here.
                </p>
              )}
            </section>

            {/* Account actions */}
            <section
              aria-label="Account"
              className={`${glass} pf-fade-up rounded-3xl p-4 sm:p-5`}
              style={{ animationDelay: "240ms" }}
            >
              <Link
                to="/signout"
                onClick={guardLeave}
                className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                <span className="inline-flex items-center gap-2">
                  <FiLogOut aria-hidden="true" /> Sign out
                </span>
                <FiArrowUpRight aria-hidden="true" />
              </Link>
            </section>
          </div>

          {/* Right: the form */}
          <div
            className="pf-fade-up relative"
            style={{ animationDelay: "120ms" }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-xl"
            />
            <section className="relative rounded-3xl bg-white shadow-2xl shadow-violet-950/50">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
              />
              <div className="border-b border-slate-100 px-5 pb-5 pt-8 sm:px-8 sm:pt-9">
                <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">
                  Your details
                </span>
                <h2 className="mb-0 mt-1 text-2xl font-bold text-slate-900">
                  Profile details
                </h2>
                <p className="mb-0 mt-1 text-xs leading-5 text-slate-500">
                  Your name, contact number, short bio, and profile photo.
                  Press Ctrl+S (or Cmd+S) to save.
                </p>
              </div>

              <form ref={formRef} onSubmit={saveProfile} noValidate>
                <div className="space-y-5 p-5 sm:p-8">
                  <div>
                    <label htmlFor="profile-fullname" className={labelCls}>
                      Full name
                      <span
                        className={`${fieldWrap} ${
                          nameInvalid
                            ? "border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/15"
                            : "border-slate-200 focus-within:border-violet-500 focus-within:ring-violet-500/15"
                        }`}
                      >
                        <FiUser aria-hidden="true" className="shrink-0" />
                        <input
                          id="profile-fullname"
                          name="fullName"
                          value={profile.fullName}
                          onChange={updateField}
                          onBlur={() => setNameTouched(true)}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          aria-invalid={nameInvalid}
                          aria-describedby={
                            nameInvalid ? "profile-fullname-error" : undefined
                          }
                          className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                        />
                      </span>
                    </label>
                    {nameInvalid && (
                      <p
                        id="profile-fullname-error"
                        role="alert"
                        className="mb-0 mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-rose-600"
                      >
                        <FiAlertCircle aria-hidden="true" /> Your full name is
                        required.
                      </p>
                    )}
                  </div>

                  <label htmlFor="profile-email" className={labelCls}>
                    Account email
                    <span className="mt-2 flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-slate-400">
                      <FiMail aria-hidden="true" className="shrink-0" />
                      <input
                        id="profile-email"
                        type="email"
                        value={userEmail}
                        readOnly
                        autoComplete="email"
                        placeholder="Your sign-in email"
                        className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-500 outline-none placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        <FiCopy aria-hidden="true" />
                      </button>
                    </span>
                    <span className="mt-1.5 block text-[11px] font-normal text-slate-400">
                      This is the email address you use to sign in.
                    </span>
                  </label>

                  <label htmlFor="profile-phone" className={labelCls}>
                    Phone number
                    <span
                      className={`${fieldWrap} border-slate-200 focus-within:border-violet-500 focus-within:ring-violet-500/15`}
                    >
                      <FiPhone aria-hidden="true" className="shrink-0" />
                      <input
                        id="profile-phone"
                        name="phoneNumber"
                        type="tel"
                        inputMode="tel"
                        value={profile.phoneNumber}
                        onChange={updateField}
                        placeholder="Enter your phone number"
                        autoComplete="tel"
                        className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                      />
                    </span>
                    <span className="mt-1.5 block text-[11px] font-normal text-slate-400">
                      Include your country code so people can reach you.
                    </span>
                  </label>

                  <div>
                    <label htmlFor="profile-bio" className={labelCls}>
                      Bio
                      <textarea
                        id="profile-bio"
                        name="bio"
                        value={profile.bio}
                        onChange={updateField}
                        placeholder="A few words about yourself…"
                        rows={5}
                        maxLength={BIO_LIMIT}
                        className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15"
                      />
                    </label>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                      {bioLength < 40 ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-slate-400">
                            Need a start?
                          </span>
                          {bioStarters.map((starter) => (
                            <button
                              key={starter}
                              type="button"
                              onClick={() => addBioStarter(starter)}
                              className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                            >
                              {starter}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span />
                      )}
                      <span
                        className={`text-[11px] tabular-nums ${bioNearLimit ? "text-amber-600" : "text-slate-400"}`}
                        aria-live="polite"
                      >
                        {bioLength}/{BIO_LIMIT} characters
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action bar that stays in view */}
                <div className="sticky bottom-3 z-10 mx-3 mb-3 flex flex-col-reverse gap-3 rounded-2xl bg-white/90 p-2 shadow-lg shadow-slate-900/10 ring-1 ring-slate-200 backdrop-blur sm:mx-5 sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="hidden items-center gap-2 pl-3 text-xs font-medium text-slate-500 sm:inline-flex"
                    aria-live="polite"
                  >
                    {isDirty ? (
                      <>
                        <FiAlertCircle
                          aria-hidden="true"
                          className="text-amber-500"
                        />
                        Unsaved changes
                      </>
                    ) : (
                      <>
                        <FiCheck
                          aria-hidden="true"
                          className="text-emerald-500"
                        />
                        All changes saved
                      </>
                    )}
                  </span>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    {isDirty && (
                      <button
                        type="button"
                        onClick={resetChanges}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        <FiRotateCcw aria-hidden="true" /> Reset
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? "Saving…" : "Save profile"}
                    </button>
                  </div>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>

      {/* Leave with unsaved changes */}
      {leaveOpen && (
        <ModalShell
          icon={<FiAlertTriangle aria-hidden="true" />}
          title="Leave without saving?"
          subtitle="You have unsaved changes to your profile. If you leave now, they will be lost."
          onClose={() => setLeaveOpen(false)}
        >
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setLeaveOpen(false);
                navigate("/");
              }}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15 ${focusRing}`}
            >
              Leave anyway
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => setLeaveOpen(false)}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 ${focusRing}`}
            >
              <FiEdit2 aria-hidden="true" /> Keep editing
            </button>
          </div>
        </ModalShell>
      )}
    </main>
  );
}

export default Profile;
