import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiFlag,
  FiHeart,
  FiList,
  FiPlus,
  FiRepeat,
  FiSearch,
  FiStar,
  FiTrash2,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { storeContext } from "../context/storeContext";
import Spinner from "../Layout/Spinner";
import { promiseCategories } from "../data/promiseCategories";
import OptionPicker from "../components/OptionPicker";
import { promiseApi } from "../services/promiseApi";
import {
  dateToApiValue,
  formatPromiseDate,
  priorityBadgeClasses,
  promisePriorities,
  promiseTypes,
  recurrenceFrequencies,
  statusBadgeClasses,
  trackingLabel,
} from "../data/promiseTracking";

const genders = [
  { id: "Female", name: "Female" },
  { id: "Male", name: "Male" },
  { id: "Other", name: "Other" },
  { id: "Prefer not to say", name: "Prefer not to say" },
];

const initialForm = {
  title: "",
  fullName: "",
  gender: "",
  description: "",
  nextOfKin: "",
  address: "",
  categoryId: "",
  priority: "MEDIUM",
  dueDate: "",
  startDate: "",
  endDate: "",
  dailyDeadlineHour: "",
  dailyDeadlineMinute: "",
  gracePeriodMinutes: 120,
  timeZone: "Africa/Lagos",
  notes: "",
  promiseType: "ONE_TIME",
  recurrenceFrequency: "WEEKLY",
};

/* Shared style tokens (same as the promise page) */
const labelCls = "block text-xs font-semibold text-slate-600";
const inputCls =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-normal text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";
const textareaCls =
  "mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";
const badgeCls =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";
const glass = "bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-md";
const kbdCls =
  "rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-slate-300";
const spotlightLayerCls =
  "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100";
const spotlightStyle = {
  background:
    "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(167,139,250,0.16), transparent 60%)",
};

const priorityAccent = {
  URGENT: "from-rose-500 to-red-400",
  HIGH: "from-rose-500 to-orange-400",
  MEDIUM: "from-amber-400 to-yellow-300",
  LOW: "from-emerald-400 to-teal-300",
};
const priorityRank = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const sortOptions = [
  { id: "smart", label: "Smart order" },
  { id: "due", label: "Due soonest" },
  { id: "priority", label: "Highest priority" },
  { id: "az", label: "A to Z" },
];

const animationStyles = `
@keyframes pk-fade-up {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@keyframes pk-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes pk-shimmer {
  to { background-position: 200% center; }
}
@keyframes pk-confetti {
  0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 1; }
  100% { transform: translate3d(var(--dx, 0px), 105vh, 0) rotate(720deg); opacity: 0.9; }
}
.pk-fade-up { animation: pk-fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pk-float { animation: pk-float 9s ease-in-out infinite; }
.pk-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: pk-shimmer 6s linear infinite;
}
.pk-confetti {
  position: absolute;
  top: 0;
  animation-name: pk-confetti;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
@media (prefers-reduced-motion: reduce) {
  .pk-fade-up, .pk-float, .pk-shimmer { animation: none; }
  .pk-confetti { display: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "linear-gradient(to bottom left, black, transparent 70%)",
  WebkitMaskImage: "linear-gradient(to bottom left, black, transparent 70%)",
};

const confettiColors = [
  "#a78bfa",
  "#e879f9",
  "#22d3ee",
  "#34d399",
  "#fbbf24",
  "#fb7185",
];
const confettiPieces = Array.from({ length: 40 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 10) * 0.07,
  duration: 2.2 + (index % 5) * 0.25,
  size: 6 + (index % 4) * 3,
  color: confettiColors[index % confettiColors.length],
  dx: ((index % 7) - 3) * 34,
  round: index % 3 === 0,
}));

function readFavoriteIds(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
}

function trackPointer(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--mx",
    `${event.clientX - rect.left}px`,
  );
  event.currentTarget.style.setProperty(
    "--my",
    `${event.clientY - rect.top}px`,
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function initialsOf(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function shortDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function categoryNameOf(promise) {
  return promiseCategories.find(
    (item) => item.id === Number(promise.categoryId),
  )?.name;
}

function dueTime(promise) {
  const time = promise.dueDate ? new Date(promise.dueDate).getTime() : NaN;
  return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time;
}

function isMissedStatus(status) {
  return status === "MISSED" || status === "CANCELLED";
}

function daysUntilDue(dueDate, status) {
  if (!dueDate || status === "FULFILLED" || isMissedStatus(status)) return null;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

// Same wording as the promise page. Pass a limit to hide far-away dates.
function countdownInfo(days, limit = Infinity) {
  if (days === null || days > limit) return null;
  if (days < 0) {
    return {
      label: days === -1 ? "Overdue by 1 day" : `Overdue by ${-days} days`,
      cls: "bg-rose-400/15 text-rose-300 ring-1 ring-rose-400/30",
    };
  }
  if (days === 0) {
    return {
      label: "Due today",
      cls: "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30",
    };
  }
  if (days === 1) {
    return {
      label: "Due tomorrow",
      cls: "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30",
    };
  }
  return {
    label: `Due in ${days} days`,
    cls: "bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/30",
  };
}

function isFilled(value) {
  return String(value ?? "").trim() !== "";
}

// Works out when the next deadline is: the exact deadline if the promise has
// an active occurrence with one, otherwise the end of the due date.
function deadlineInfo(promise) {
  const activeOccurrence = Array.isArray(promise.occurrences)
    ? promise.occurrences.find((occurrence) =>
        ["PENDING", "IN_PROGRESS"].includes(occurrence.status),
      )
    : null;
  if (activeOccurrence?.deadlineAt) {
    const exact = new Date(activeOccurrence.deadlineAt);
    if (!Number.isNaN(exact.getTime())) {
      return { target: exact, eventStart: exact };
    }
  }
  const raw = activeOccurrence?.dueDate || promise.dueDate;
  const match =
    typeof raw === "string" ? raw.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return {
    target: new Date(year, month, day, 23, 59, 59),
    eventStart: new Date(year, month, day, 9, 0, 0),
  };
}

function downloadCalendarEvent({ title, description, start }) {
  const pad = (value) => String(value).padStart(2, "0");
  const stamp = (date) =>
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
  const escapeText = (text) =>
    String(text || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  const end = new Date(start.getTime() + 30 * 60000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Promise Keeper//EN",
    "BEGIN:VEVENT",
    `UID:${start.getTime()}-${Math.random().toString(36).slice(2)}@promisekeeper`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`Promise: ${title}`)}`,
    `DESCRIPTION:${escapeText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "promise-reminder.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function CountUp({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    const from = previous.current;
    const duration = reduceMotion ? 0 : 800;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = duration ? Math.min((now - start) / duration, 1) : 1;
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previous.current = value;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {display}
      {suffix}
    </>
  );
}

function Gauge({ value, label, colors, gaugeId, children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const shown = mounted ? value : 0;
  const offset = circumference - (shown / 100) * circumference;

  return (
    <div
      className="relative grid size-32 shrink-0 place-items-center sm:size-36"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span
        aria-hidden="true"
        className="absolute inset-3 rounded-full opacity-30 blur-xl"
        style={{ backgroundColor: colors[1] }}
      />
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90">
        <defs>
          <linearGradient id={gaugeId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="55%" stopColor={colors[1]} />
            <stop offset="100%" stopColor={colors[2]} />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="9"
          className="stroke-white/10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          stroke={`url(#${gaugeId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      <div className="absolute text-center">{children}</div>
    </div>
  );
}

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="pk-float absolute -left-32 -top-32 size-[30rem] rounded-full bg-violet-600/30 blur-3xl" />
      <div
        className="pk-float absolute -right-24 top-40 size-[26rem] rounded-full bg-fuchsia-600/20 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="pk-float absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-cyan-500/15 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}

function Confetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {confettiPieces.map((piece, index) => (
        <span
          key={index}
          className="pk-confetti"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.round ? piece.size : piece.size * 0.45,
            backgroundColor: piece.color,
            borderRadius: piece.round ? "9999px" : "2px",
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            "--dx": `${piece.dx}px`,
          }}
        />
      ))}
    </div>
  );
}

function ModalShell({
  title,
  subtitle,
  icon,
  tone = "violet",
  onClose,
  children,
}) {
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

  const iconTone =
    tone === "rose"
      ? "from-rose-500 to-orange-400 shadow-rose-500/40"
      : tone === "amber"
        ? "from-amber-400 to-orange-500 shadow-amber-500/40"
        : "from-violet-500 to-fuchsia-500 shadow-fuchsia-500/40";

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
        className="pk-fade-up relative w-full max-w-md rounded-3xl bg-slate-900 p-6 shadow-2xl shadow-black/60 ring-1 ring-white/15"
      >
        <div className="flex items-start gap-4">
          <span
            className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl text-white shadow-lg ${iconTone}`}
          >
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

function Field({ htmlFor, label, optional, className = "", children }) {
  return (
    <label htmlFor={htmlFor} className={`${labelCls} ${className}`}>
      {label}
      {optional && (
        <span className="font-normal text-slate-400"> (optional)</span>
      )}
      {children}
    </label>
  );
}

function StepHeader({ number, title, text, id }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-xs font-bold text-white shadow-md shadow-violet-500/30">
        {number}
      </span>
      <div>
        <h3 id={id} className="mb-0.5 text-sm font-semibold text-slate-900">
          {title}
        </h3>
        <p className="mb-0 text-xs leading-5 text-slate-500">{text}</p>
      </div>
    </div>
  );
}

// Live countdown for the "Up next" card, same look as the promise page.
function MiniCountdown({ deadline }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const overdue = deadline.target.getTime() < now;
  const totalSeconds = Math.floor(
    Math.abs(deadline.target.getTime() - now) / 1000,
  );
  const units = [
    { label: "Days", value: Math.floor(totalSeconds / 86400) },
    { label: "Hrs", value: Math.floor((totalSeconds % 86400) / 3600) },
    { label: "Min", value: Math.floor((totalSeconds % 3600) / 60) },
    { label: "Sec", value: totalSeconds % 60 },
  ];
  const tile = overdue
    ? "bg-rose-400/10 text-rose-100 ring-rose-400/25"
    : "bg-white/5 text-white ring-white/10";

  return (
    <div
      role="timer"
      aria-label={`${overdue ? "Overdue by" : "Time remaining:"} ${units[0].value} days, ${units[1].value} hours, ${units[2].value} minutes`}
      className="grid grid-cols-4 gap-2"
    >
      {units.map((unit) => (
        <div
          key={unit.label}
          aria-hidden="true"
          className={`min-w-[3.25rem] rounded-xl px-2 py-2 text-center ring-1 sm:min-w-[3.75rem] ${tile}`}
        >
          <strong className="block text-xl font-bold leading-none tabular-nums sm:text-2xl">
            {String(unit.value).padStart(2, "0")}
          </strong>
          <span className="mt-1 block text-[9px] font-medium uppercase tracking-widest opacity-70">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const {
    token,
    apiUrl,
    userEmail,
    promises = [],
    setPromises,
    getAllPromises,
    isLoading,
  } = useContext(storeContext);
  const [form, setForm] = useState(initialForm);
  const [isSavingPromise, setIsSavingPromise] = useState(false);
  const isSavingPromiseRef = useRef(false);
  const [selectedPromiseIds, setSelectedPromiseIds] = useState([]);
  const [isDeletingSelected, setIsDeletingSelected] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("smart");
  const [compact, setCompact] = useState(false);
  const [dayFilter, setDayFilter] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const formRef = useRef(null);
  const searchRef = useRef(null);
  const heroRef = useRef(null);
  const favoriteStorageKey = `promiseFavorites:${userEmail || "default"}`;
  const [favoriteState, setFavoriteState] = useState(() => ({
    storageKey: favoriteStorageKey,
    ids: readFavoriteIds(favoriteStorageKey),
  }));
  const favoriteIds =
    favoriteState.storageKey === favoriteStorageKey
      ? favoriteState.ids
      : readFavoriteIds(favoriteStorageKey);

  // On mobile the form is tucked away once you have promises; on large screens it is always visible.
  const formVisible = showForm || promises.length === 0;
  const isFormDirty = JSON.stringify(form) !== JSON.stringify(initialForm);

  function focusForm() {
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("promise-title")?.focus({ preventScroll: true });
    }, 60);
  }

  function openForm() {
    setShowForm(true);
    focusForm();
  }

  // Shows the slim sticky bar once the hero scrolls out of view.
  useEffect(() => {
    const node = heroRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      ([entry]) =>
        setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isLoading]);

  // Warns before leaving the page with an unsaved draft.
  useEffect(() => {
    if (!isFormDirty) return undefined;
    function onBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isFormDirty]);

  // Keyboard shortcuts: N opens the form, / jumps to search.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (deleteOpen) return;
      const target = event.target;
      const tag = target?.tagName;
      if (
        ["INPUT", "TEXTAREA", "SELECT"].includes(tag) ||
        target?.isContentEditable
      ) {
        return;
      }
      if (event.key === "/") {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setShowForm(true);
        setTimeout(() => {
          formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
          document
            .getElementById("promise-title")
            ?.focus({ preventScroll: true });
        }, 60);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteOpen]);

  function toggleFavorite(promiseId) {
    const id = String(promiseId);
    setFavoriteState((current) => {
      const currentIds =
        current.storageKey === favoriteStorageKey
          ? current.ids
          : readFavoriteIds(favoriteStorageKey);
      const next = currentIds.includes(id)
        ? currentIds.filter((favoriteId) => favoriteId !== id)
        : [...currentIds, id];
      localStorage.setItem(favoriteStorageKey, JSON.stringify(next));
      return { storageKey: favoriteStorageKey, ids: next };
    });
  }

  const isFavoritePromise = (promise) =>
    favoriteIds.includes(String(promise.promiseId ?? promise.id));

  // Prioritized promises always come first, then the chosen sort applies.
  const prioritizedPromises = [...promises].sort((first, second) => {
    const favoriteDiff =
      Number(isFavoritePromise(second)) - Number(isFavoritePromise(first));
    if (favoriteDiff) return favoriteDiff;
    if (sortBy === "due") return dueTime(first) - dueTime(second);
    if (sortBy === "priority") {
      return (
        (priorityRank[first.priority] ?? 2) -
        (priorityRank[second.priority] ?? 2)
      );
    }
    if (sortBy === "az") {
      return String(first.title || "").localeCompare(
        String(second.title || ""),
      );
    }
    return 0;
  });

  const filterTabs = [
    { id: "all", label: "All", match: () => true },
    {
      id: "active",
      label: "Active",
      match: (promise) => ["PENDING", "IN_PROGRESS"].includes(promise.status),
    },
    {
      id: "continuous",
      label: "Continuous",
      match: (promise) => promise.promiseType === "CONTINUOUS",
    },
    {
      id: "fulfilled",
      label: "Fulfilled",
      match: (promise) => promise.status === "FULFILLED",
    },
    {
      id: "prioritized",
      label: "Prioritized",
      match: (promise) => isFavoritePromise(promise),
    },
  ].map((tab) => ({ ...tab, count: promises.filter(tab.match).length }));
  const activeTab =
    filterTabs.find((tab) => tab.id === filter) || filterTabs[0];

  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = (promise) =>
    !normalizedQuery ||
    [
      promise.title,
      promise.description,
      promise.fullName,
      categoryNameOf(promise),
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  const matchesDay = (promise) =>
    dayFilter === null ||
    daysUntilDue(promise.dueDate, promise.status) === dayFilter;
  const visiblePromises = prioritizedPromises
    .filter(activeTab.match)
    .filter(matchesQuery)
    .filter(matchesDay);

  const selectablePromiseIds = promises
    .map((promise) => promise.promiseId ?? promise.id)
    .filter((id) => id != null)
    .map(String);
  const visibleSelectableIds = visiblePromises
    .map((promise) => promise.promiseId ?? promise.id)
    .filter((id) => id != null)
    .map(String);
  const allVisibleSelected =
    visibleSelectableIds.length > 0 &&
    visibleSelectableIds.every((id) => selectedPromiseIds.includes(id));

  const activeCount = promises.filter((promise) =>
    ["PENDING", "IN_PROGRESS"].includes(promise.status),
  ).length;
  const continuousCount = promises.filter(
    (promise) => promise.promiseType === "CONTINUOUS",
  ).length;
  const fulfilledCount = promises.filter(
    (promise) => promise.status === "FULFILLED",
  ).length;
  const keptRate = promises.length
    ? Math.round((fulfilledCount / promises.length) * 100)
    : 0;
  const ringMessage = !promises.length
    ? "Make your first promise to get started."
    : keptRate >= 75
      ? "You are on a roll. Keep it up!"
      : keptRate >= 40
        ? "Good progress. Keep going."
        : "Every kept promise counts.";

  // Totals across all recurring promises.
  const occurrenceKept = promises.reduce(
    (sum, promise) => sum + Number(promise.fulfilledCount ?? 0),
    0,
  );
  const occurrenceMissed = promises.reduce(
    (sum, promise) => sum + Number(promise.cancelledCount ?? 0),
    0,
  );
  const occurrenceTotal = occurrenceKept + occurrenceMissed;
  const occurrenceRate = occurrenceTotal
    ? Math.round((occurrenceKept / occurrenceTotal) * 100)
    : 0;

  const dueDays = promises.map((promise) =>
    daysUntilDue(promise.dueDate, promise.status),
  );
  const hasDue = dueDays.some((days) => days !== null);
  const overdueCount = dueDays.filter(
    (days) => days !== null && days < 0,
  ).length;
  const dueSoonCount = dueDays.filter(
    (days) => days !== null && days >= 0 && days <= 7,
  ).length;

  const weekDays = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return {
      offset,
      weekday: date.toLocaleDateString(undefined, { weekday: "short" }),
      fullLabel: date.toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
      day: date.getDate(),
      count: dueDays.filter((days) => days === offset).length,
    };
  });
  const activeDayLabel =
    dayFilter !== null
      ? weekDays.find((day) => day.offset === dayFilter)?.fullLabel
      : null;

  const upNext = promises
    .filter((promise) => daysUntilDue(promise.dueDate, promise.status) !== null)
    .sort(
      (first, second) => new Date(first.dueDate) - new Date(second.dueDate),
    )[0];
  const upNextId = upNext ? (upNext.promiseId ?? upNext.id) : null;
  const upNextDays = upNext
    ? daysUntilDue(upNext.dueDate, upNext.status)
    : null;
  const upNextChip = countdownInfo(upNextDays);
  const upNextDeadline = upNext ? deadlineInfo(upNext) : null;

  function addUpNextToCalendar() {
    if (!upNext || !upNextDeadline) return;
    downloadCalendarEvent({
      title: upNext.title || "Untitled promise",
      description: upNext.description || "",
      start: upNextDeadline.eventStart,
    });
    toast.success("Calendar reminder downloaded.");
  }

  const stats = [
    {
      label: "Total promises",
      value: promises.length,
      icon: FiHeart,
      gradient: "from-violet-500 to-fuchsia-500",
      glow: "shadow-violet-500/40",
    },
    {
      label: "Active now",
      value: activeCount,
      icon: FiClock,
      gradient: "from-cyan-400 to-sky-500",
      glow: "shadow-cyan-500/40",
    },
    {
      label: "Continuous",
      value: continuousCount,
      icon: FiRepeat,
      gradient: "from-fuchsia-500 to-pink-500",
      glow: "shadow-fuchsia-500/40",
      note: occurrenceTotal
        ? `${occurrenceKept} kept · ${occurrenceMissed} missed`
        : null,
    },
    {
      label: "Fulfilled",
      value: fulfilledCount,
      icon: FiCheckCircle,
      gradient: "from-emerald-400 to-teal-500",
      glow: "shadow-emerald-500/40",
    },
  ];

  const requiredFields = [
    form.title,
    form.description,
    form.categoryId,
    form.fullName,
    ...(form.promiseType === "ONE_TIME"
      ? [form.dueDate]
      : [form.startDate, form.endDate]),
  ];
  const requiredDone = requiredFields.filter(isFilled).length;
  const requiredPercent = Math.round(
    (requiredDone / requiredFields.length) * 100,
  );

  const previewCategory = promiseCategories.find(
    (item) => item.id === Number(form.categoryId),
  )?.name;
  const previewWhen =
    form.promiseType === "ONE_TIME"
      ? form.dueDate
        ? `Due ${shortDate(form.dueDate)}`
        : "No due date yet"
      : form.startDate && form.endDate
        ? `${shortDate(form.startDate)} to ${shortDate(form.endDate)}`
        : "Pick a start and end date";

  const selectedPromises = promises.filter((promise) =>
    selectedPromiseIds.includes(String(promise.promiseId ?? promise.id)),
  );

  function resetFilters() {
    setQuery("");
    setFilter("all");
    setDayFilter(null);
  }

  function togglePromiseSelection(promiseId) {
    const id = String(promiseId);
    setSelectedPromiseIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  }

  function toggleSelectAll() {
    setSelectedPromiseIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleSelectableIds.includes(id))
        : [...new Set([...current, ...visibleSelectableIds])],
    );
  }

  function requestDeleteSelected() {
    const idsToDelete = selectedPromiseIds.filter((id) =>
      selectablePromiseIds.includes(id),
    );
    if (!idsToDelete.length) return;
    setDeleteOpen(true);
  }

  async function deleteSelectedPromises() {
    const idsToDelete = selectedPromiseIds.filter((id) =>
      selectablePromiseIds.includes(id),
    );
    if (!idsToDelete.length) return;

    setIsDeletingSelected(true);
    try {
      const results = await Promise.allSettled(
        idsToDelete.map(async (id) => {
          await promiseApi.remove(apiUrl, token, id);
          return id;
        }),
      );

      const deletedIds = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);
      const failedCount = results.length - deletedIds.length;

      if (deletedIds.length) {
        setPromises((current) =>
          current.filter(
            (promise) =>
              !deletedIds.includes(String(promise.promiseId ?? promise.id)),
          ),
        );
        setSelectedPromiseIds((current) =>
          current.filter((id) => !deletedIds.includes(id)),
        );

        const remainingFavorites = favoriteIds.filter(
          (id) => !deletedIds.includes(id),
        );
        setFavoriteState({
          storageKey: favoriteStorageKey,
          ids: remainingFavorites,
        });
        localStorage.setItem(
          favoriteStorageKey,
          JSON.stringify(remainingFavorites),
        );
        toast.success(
          `${deletedIds.length} ${deletedIds.length === 1 ? "promise" : "promises"} deleted.`,
        );
        await getAllPromises();
      }

      if (failedCount) {
        toast.error(
          `${failedCount} ${failedCount === 1 ? "promise could" : "promises could"} not be deleted. Please try again.`,
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not delete the selected promises. Please try again.");
    } finally {
      setIsDeletingSelected(false);
    }
  }

  function confirmDeleteSelected() {
    setDeleteOpen(false);
    deleteSelectedPromises();
  }

  const updateField = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  function clearForm() {
    setForm(initialForm);
  }

  async function savePromise(event) {
    event.preventDefault();
    if (isSavingPromiseRef.current) return;
    if (!form.categoryId) {
      toast.error("Choose a category for your promise.");
      return;
    }

    if (form.promiseType === "ONE_TIME" && !form.dueDate) {
      toast.error("Choose a due date for your promise.");
      return;
    }

    if (form.promiseType === "CONTINUOUS") {
      if (!form.startDate || !form.endDate) {
        toast.error(
          "Choose a start date and end date for this continuous promise.",
        );
        return;
      }
      if (!form.recurrenceFrequency) {
        toast.error("Choose how often this promise repeats.");
        return;
      }
      if (new Date(form.endDate) < new Date(form.startDate)) {
        toast.error("End date cannot be before the start date.");
        return;
      }
    }

    const parsedDeadlineHour =
      form.dailyDeadlineHour === "" || form.dailyDeadlineHour === null
        ? null
        : Number(form.dailyDeadlineHour);
    const parsedDeadlineMinute =
      form.dailyDeadlineMinute === "" || form.dailyDeadlineMinute === null
        ? null
        : Number(form.dailyDeadlineMinute);

    if (
      (parsedDeadlineHour === null && parsedDeadlineMinute !== null) ||
      (parsedDeadlineHour !== null && parsedDeadlineMinute === null)
    ) {
      toast.error("Set both the deadline hour and minute together.");
      return;
    }

    isSavingPromiseRef.current = true;
    setIsSavingPromise(true);
    try {
      const payload = {
        title: form.title,
        fullName: form.fullName,
        gender: form.gender,
        description: form.description,
        nextOfKin: form.nextOfKin,
        address: form.address,
        categoryId: Number(form.categoryId),
        priority: form.priority,
        dueDate:
          form.promiseType === "ONE_TIME" ? dateToApiValue(form.dueDate) : null,
        startDate:
          form.promiseType === "CONTINUOUS"
            ? dateToApiValue(form.startDate)
            : null,
        endDate:
          form.promiseType === "CONTINUOUS"
            ? dateToApiValue(form.endDate)
            : null,
        dailyDeadlineHour: parsedDeadlineHour,
        dailyDeadlineMinute: parsedDeadlineMinute,
        gracePeriodMinutes: Number(form.gracePeriodMinutes || 120),
        timeZone: form.timeZone || "Africa/Lagos",
        notes: form.notes,
        promiseType: form.promiseType,
        ...(form.promiseType === "CONTINUOUS"
          ? { recurrenceFrequency: form.recurrenceFrequency || "WEEKLY" }
          : { recurrenceFrequency: null }),
      };
      const data = await promiseApi.create(apiUrl, token, payload);

      toast.success(data.message || "Promise created.");
      clearForm();
      setShowForm(false);
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 3400);
      await getAllPromises();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Network error. Please try again.");
    } finally {
      isSavingPromiseRef.current = false;
      setIsSavingPromise(false);
    }
  }

  if (isLoading) return <Spinner />;

  const barVisible = showBar;

  return (
    <main className="relative min-h-[65vh] overflow-x-clip bg-slate-950 px-4 py-6 text-slate-200 sm:px-6 sm:py-10 lg:px-8">
      <style>{animationStyles}</style>
      <Backdrop />
      {celebrate && <Confetti />}

      <div className="relative mx-auto max-w-7xl">
        {/* Slim bar that follows you once the hero scrolls away */}
        <div className="sticky top-3 z-40 h-0">
          <div
            className={`absolute inset-x-0 top-0 transition duration-300 ${barVisible ? "visible translate-y-0 opacity-100" : "invisible -translate-y-4 opacity-0"}`}
          >
            <div className="flex items-center gap-3 rounded-2xl bg-slate-900/85 px-3 py-2 shadow-xl shadow-black/40 ring-1 ring-white/15 backdrop-blur-xl">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
                <FiHeart aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="mb-0 truncate text-sm font-semibold text-white">
                  My promises
                </p>
                <p className="mb-0 truncate text-[11px] text-slate-400">
                  {activeCount} active · {dueSoonCount} due this week
                  {overdueCount > 0 ? ` · ${overdueCount} overdue` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowForm(true);
                  focusForm();
                }}
                className={`inline-flex min-h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 text-xs font-semibold text-white shadow-md shadow-fuchsia-500/30 transition hover:-translate-y-0.5 ${focusRing}`}
              >
                <FiPlus aria-hidden="true" /> New promise
              </button>
            </div>
          </div>
        </div>

        {/* Hero with gradient border */}
        <header
          ref={heroRef}
          className="pk-fade-up relative mb-6 rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px"
        >
          <div className="relative overflow-hidden rounded-[23px] bg-slate-950/85 px-5 py-7 backdrop-blur-xl sm:px-9 sm:py-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={dotGridStyle}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
                  </span>
                  {greeting()}
                </span>
                <h1 className="mb-0 mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Your word, <span className="pk-shimmer">kept.</span>
                </h1>
                <p className="mb-0 mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
                  Capture every commitment, track each deadline and watch your
                  follow-through grow, one promise at a time.
                </p>
                {promises.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                      <span className="size-1.5 rounded-full bg-cyan-400" />
                      {activeCount} active
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 ring-1 ring-white/10">
                      <span className="size-1.5 rounded-full bg-amber-400" />
                      {dueSoonCount} due this week
                    </span>
                    {overdueCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 ring-1 ring-rose-400/30">
                        <span className="size-1.5 rounded-full bg-rose-400" />
                        {overdueCount} overdue
                      </span>
                    )}
                    {occurrenceTotal > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/25">
                        <FiRepeat aria-hidden="true" />
                        {occurrenceRate}% kept on recurring promises
                      </span>
                    )}
                  </div>
                )}
                <p className="mb-0 mt-5 hidden items-center gap-2 text-[11px] text-slate-500 lg:flex">
                  Shortcuts
                  <span className="flex items-center gap-1.5">
                    <kbd className={kbdCls}>N</kbd> new promise
                  </span>
                  <span className="flex items-center gap-1.5">
                    <kbd className={kbdCls}>/</kbd> search
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 sm:p-5">
                <Gauge
                  value={keptRate}
                  label="Percentage of promises fulfilled"
                  colors={["#a78bfa", "#e879f9", "#22d3ee"]}
                  gaugeId="gauge-kept"
                >
                  <strong className="block text-2xl font-bold leading-none tabular-nums text-white sm:text-3xl">
                    <CountUp value={keptRate} suffix="%" />
                  </strong>
                  <span className="mt-1 block text-[10px] font-medium uppercase tracking-widest text-slate-400">
                    kept
                  </span>
                </Gauge>
                <div className="max-w-[10.5rem]">
                  <p className="mb-0 text-sm font-semibold text-white">
                    Promises kept
                  </p>
                  <p className="mb-0 mt-1 text-xs leading-5 text-slate-400">
                    {fulfilledCount} of {promises.length}{" "}
                    {promises.length === 1 ? "promise" : "promises"} fulfilled.
                  </p>
                  <p className="mb-0 mt-2 text-xs font-medium leading-5 text-fuchsia-300">
                    {ringMessage}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {stats.map(
            (
              { label, value, note, icon: Icon, gradient, glow },
              index,
            ) => (
              <article
                key={label}
                onMouseMove={trackPointer}
                style={{ animationDelay: `${80 + index * 70}ms` }}
                className={`${glass} pk-fade-up group relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07] sm:flex-row sm:items-center sm:gap-4 sm:p-5`}
              >
                <span
                  aria-hidden="true"
                  className={spotlightLayerCls}
                  style={spotlightStyle}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
                <Icon
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 -right-4 size-24 text-white/[0.04] transition duration-300 group-hover:text-white/[0.09]"
                />
                <span
                  className={`relative grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xl text-white shadow-lg ${gradient} ${glow}`}
                >
                  <Icon aria-hidden="true" />
                </span>
                <div className="relative min-w-0">
                  <strong className="block text-3xl font-bold leading-none tabular-nums text-white">
                    <CountUp value={value} />
                  </strong>
                  <span className="mt-1.5 block truncate text-xs text-slate-400">
                    {label}
                  </span>
                  {note && (
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {note}
                    </span>
                  )}
                </div>
              </article>
            ),
          )}
        </div>

        {/* Up next + next 7 days */}
        {(upNext || hasDue) && (
          <div
            className={`mb-6 grid gap-4 ${upNext && hasDue ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : ""}`}
          >
            {upNext && (
              <section
                aria-label="Up next"
                className={`pk-fade-up rounded-3xl bg-gradient-to-r p-px ${upNextDays < 0 ? "from-rose-500/70 via-rose-400/50 to-orange-400/60" : "from-cyan-400/60 via-violet-500/50 to-fuchsia-500/60"}`}
                style={{ animationDelay: "360ms" }}
              >
                <div className="flex h-full flex-col justify-between gap-5 rounded-[23px] bg-slate-950/90 p-5 sm:p-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-xl text-white shadow-lg shadow-amber-500/30">
                      <FiZap aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-widest ${upNextDays < 0 ? "text-rose-300" : "text-amber-300"}`}
                      >
                        {upNextDays < 0 ? "Needs attention" : "Up next"}
                      </span>
                      <h2 className="mb-0 mt-0.5 truncate text-base font-semibold text-white sm:text-lg">
                        {upNext.title}
                      </h2>
                      <p className="mb-0 mt-0.5 truncate text-xs text-slate-400">
                        Due {formatPromiseDate(upNext.dueDate)}
                        {upNext.fullName ? ` · ${upNext.fullName}` : ""}
                      </p>
                    </div>
                  </div>

                  {upNextDeadline && <MiniCountdown deadline={upNextDeadline} />}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {upNextChip ? (
                      <span className={`${badgeCls} ${upNextChip.cls}`}>
                        <FiClock aria-hidden="true" />
                        {upNextChip.label}
                      </span>
                    ) : (
                      <span />
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      {upNextDeadline && (
                        <button
                          type="button"
                          onClick={addUpNextToCalendar}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white/10 px-4 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
                        >
                          <FiCalendar aria-hidden="true" /> Add to calendar
                        </button>
                      )}
                      {upNextId != null && (
                        <Link
                          to={`/promise/${upNextId}`}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-slate-900 transition hover:bg-violet-100 ${focusRing}`}
                        >
                          Open
                          <FiArrowUpRight aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {hasDue && (
              <section
                aria-label="Next 7 days"
                className={`${glass} pk-fade-up rounded-3xl p-5 sm:p-6`}
                style={{ animationDelay: "420ms" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                      Next 7 days
                    </span>
                    <p className="mb-0 mt-0.5 text-sm font-semibold text-white">
                      {dueSoonCount === 0
                        ? "A clear week ahead"
                        : `${dueSoonCount} ${dueSoonCount === 1 ? "promise" : "promises"} due`}
                    </p>
                  </div>
                  {overdueCount > 0 && (
                    <span
                      className={`${badgeCls} bg-rose-400/15 text-rose-300 ring-1 ring-rose-400/30`}
                    >
                      {overdueCount} overdue
                    </span>
                  )}
                </div>
                <ol className="mb-0 mt-4 grid list-none grid-cols-7 gap-1.5 p-0 sm:gap-2">
                  {weekDays.map((day) => {
                    const isPicked = dayFilter === day.offset;
                    return (
                      <li key={day.offset}>
                        <button
                          type="button"
                          aria-pressed={isPicked}
                          aria-label={`${day.fullLabel}: ${day.count} due. Show these promises.`}
                          title={`${day.fullLabel}: ${day.count} due`}
                          disabled={day.count === 0}
                          onClick={() =>
                            setDayFilter(isPicked ? null : day.offset)
                          }
                          className={`flex w-full flex-col items-center gap-1 rounded-xl py-2 text-center ring-1 transition disabled:cursor-default ${focusRing} ${
                            isPicked
                              ? "bg-gradient-to-b from-fuchsia-500/40 to-violet-500/20 ring-fuchsia-300/70"
                              : day.offset === 0
                                ? "bg-gradient-to-b from-violet-500/30 to-fuchsia-500/10 ring-violet-400/50 hover:ring-violet-300"
                                : "bg-white/[0.03] ring-white/10 enabled:hover:bg-white/[0.08]"
                          }`}
                        >
                          <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                            {day.weekday}
                          </span>
                          <span className="text-base font-bold leading-none text-white sm:text-lg">
                            {day.day}
                          </span>
                          <span
                            className={`mt-1 grid size-5 place-items-center rounded-full text-[10px] font-bold ${
                              day.count
                                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950"
                                : "bg-white/5"
                            }`}
                          >
                            {day.count ? (
                              day.count
                            ) : (
                              <span className="size-1 rounded-full bg-slate-600" />
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <p className="mb-0 mt-3 text-[11px] text-slate-500">
                  Tap a day to see only the promises due then.
                </p>
              </section>
            )}
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Promise list */}
          <section
            aria-labelledby="promise-list-title"
            className="order-2 lg:order-1"
          >
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                  Your commitments
                </span>
                <h2
                  id="promise-list-title"
                  className="mb-0 mt-1 text-2xl font-bold text-white"
                >
                  My promises
                  <span className="ml-2 inline-grid min-w-7 place-items-center rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-2 py-0.5 align-middle text-xs font-semibold text-white">
                    {promises.length}
                  </span>
                </h2>
              </div>
            </div>

            {promises.length > 0 && (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-auto sm:min-w-0 sm:flex-1">
                    <FiSearch
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      ref={searchRef}
                      type="text"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setQuery("");
                          event.currentTarget.blur();
                        }
                      }}
                      placeholder="Search by title, person or category"
                      aria-label="Search promises"
                      className="h-11 w-full rounded-xl border-0 bg-white/5 pl-10 pr-10 text-sm text-white outline-none ring-1 ring-white/10 transition placeholder:text-slate-500 focus:bg-white/[0.07] focus:ring-2 focus:ring-violet-400"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <FiX aria-hidden="true" />
                      </button>
                    ) : (
                      <kbd
                        className={`${kbdCls} pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 lg:block`}
                      >
                        /
                      </kbd>
                    )}
                  </div>

                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    aria-label="Sort promises"
                    className="h-11 flex-1 rounded-xl border-0 bg-white/5 px-3 text-xs font-semibold text-slate-200 outline-none ring-1 ring-white/10 transition [color-scheme:dark] focus:ring-2 focus:ring-violet-400 sm:flex-none"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setCompact((current) => !current)}
                    aria-pressed={compact}
                    className={`inline-flex h-11 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition ${focusRing} ${
                      compact
                        ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25"
                        : "bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
                    }`}
                  >
                    <FiList aria-hidden="true" />
                    Compact
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Filter promises"
                  className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1"
                >
                  {filterTabs.map((tab) => {
                    const isActiveTab = tab.id === filter;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={isActiveTab}
                        onClick={() => setFilter(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${focusRing} ${
                          isActiveTab
                            ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25"
                            : "bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
                        }`}
                      >
                        {tab.label}
                        <span
                          className={`rounded-full px-1.5 py-px text-[10px] ${isActiveTab ? "bg-white/25 text-white" : "bg-white/10 text-slate-400"}`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeDayLabel && (
                  <div className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-fuchsia-500/10 px-3.5 py-2.5 ring-1 ring-fuchsia-400/30">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-fuchsia-100">
                      <FiCalendar aria-hidden="true" />
                      Showing promises due {activeDayLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDayFilter(null)}
                      aria-label="Clear the day filter"
                      className="grid size-7 shrink-0 place-items-center rounded-full text-fuchsia-100 transition hover:bg-white/10"
                    >
                      <FiX aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div
                  className={`sticky top-[4.75rem] z-20 mb-4 flex flex-col gap-3 rounded-2xl p-3.5 ring-1 backdrop-blur-xl transition sm:flex-row sm:items-center sm:justify-between sm:px-4 ${
                    selectedPromiseIds.length
                      ? "bg-slate-900/90 shadow-lg shadow-fuchsia-500/10 ring-fuchsia-400/40"
                      : "bg-slate-900/60 ring-white/10"
                  }`}
                >
                  <label className="inline-flex min-h-8 cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-300">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      disabled={visibleSelectableIds.length === 0}
                      aria-label="Select all promises in this view"
                      className={`size-4 rounded border-slate-600 accent-fuchsia-500 ${focusRing}`}
                    />
                    Select all {visiblePromises.length}{" "}
                    {visiblePromises.length === 1 ? "promise" : "promises"}
                  </label>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span
                      className="text-xs text-slate-400"
                      aria-live="polite"
                    >
                      {selectedPromiseIds.length} selected
                    </span>
                    <button
                      type="button"
                      onClick={requestDeleteSelected}
                      disabled={
                        selectedPromiseIds.length === 0 || isDeletingSelected
                      }
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FiTrash2 aria-hidden="true" />
                      {isDeletingSelected ? "Deleting…" : "Delete selected"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {promises.length ? (
              visiblePromises.length ? (
                <div className={compact ? "space-y-2" : "space-y-3"}>
                  {visiblePromises.map((promise, index) => {
                    const id = promise.promiseId ?? promise.id;
                    const isFavorite = favoriteIds.includes(String(id));
                    const isSelected = selectedPromiseIds.includes(String(id));
                    const categoryName = categoryNameOf(promise);
                    const accent =
                      priorityAccent[promise.priority || "MEDIUM"] ||
                      "from-violet-500 to-fuchsia-500";
                    const due = countdownInfo(
                      daysUntilDue(promise.dueDate, promise.status),
                      7,
                    );
                    const isContinuousPromise =
                      promise.promiseType === "CONTINUOUS";
                    const keptCount = promise.fulfilledCount ?? 0;
                    const missedCount = promise.cancelledCount ?? 0;
                    const totalChecks = keptCount + missedCount;
                    const consistency = totalChecks
                      ? Math.round((keptCount / totalChecks) * 100)
                      : 0;
                    return (
                      <article
                        key={id ?? `${promise.title}-${index}`}
                        onMouseMove={trackPointer}
                        style={{
                          animationDelay: `${Math.min(index, 6) * 60}ms`,
                        }}
                        className={`pk-fade-up group relative overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-950/40 ${
                          compact
                            ? "p-3 pl-4 sm:p-4 sm:pl-5"
                            : "p-4 pl-5 sm:p-5 sm:pl-6"
                        } ${
                          isFavorite
                            ? "bg-amber-400/[0.07] ring-1 ring-amber-400/50 hover:bg-amber-400/10"
                            : isSelected
                              ? "bg-violet-500/10 ring-1 ring-violet-400/60"
                              : "bg-white/[0.04] ring-1 ring-white/10 hover:bg-white/[0.07] hover:ring-white/20"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={spotlightLayerCls}
                          style={spotlightStyle}
                        />
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${accent}`}
                        />
                        <div className="relative flex items-start gap-3">
                          {id != null && (
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => togglePromiseSelection(id)}
                              aria-label={`Select ${promise.title || "promise"} for deletion`}
                              className="mt-1 size-4 shrink-0 cursor-pointer rounded border-slate-600 accent-fuchsia-500"
                            />
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`${badgeCls} bg-white/10 text-slate-200`}
                              >
                                {categoryName || "Personal promise"}
                              </span>
                              <span
                                className={`${badgeCls} ${statusBadgeClasses[promise.status] || statusBadgeClasses.PENDING}`}
                              >
                                {trackingLabel(promise.status)}
                              </span>
                              <span
                                className={`${badgeCls} bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/20`}
                              >
                                {isContinuousPromise && (
                                  <FiRepeat aria-hidden="true" />
                                )}
                                {isContinuousPromise
                                  ? "Continuous"
                                  : "One-time"}
                              </span>
                              {isFavorite && (
                                <span
                                  className={`${badgeCls} bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30`}
                                >
                                  <FiStar
                                    aria-hidden="true"
                                    className="fill-current"
                                  />
                                  Prioritized
                                </span>
                              )}
                              {due && (
                                <span className={`${badgeCls} ${due.cls}`}>
                                  <FiClock aria-hidden="true" />
                                  {due.label}
                                </span>
                              )}
                            </div>

                            <h3
                              className={`mb-1 break-words font-semibold text-white ${
                                compact
                                  ? "mt-2 text-sm sm:text-base"
                                  : "mt-3 text-base sm:text-lg"
                              }`}
                            >
                              {promise.title}
                            </h3>
                            {!compact && promise.description && (
                              <p className="mb-0 line-clamp-3 text-sm leading-6 text-slate-400">
                                {promise.description}
                              </p>
                            )}

                            <div
                              className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400 ${compact ? "mt-2" : "mt-3"}`}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <FiFlag
                                  aria-hidden="true"
                                  className="text-fuchsia-300"
                                />
                                <span
                                  className={`rounded-full px-2 py-0.5 font-semibold ${priorityBadgeClasses[promise.priority || "MEDIUM"] || priorityBadgeClasses.MEDIUM}`}
                                >
                                  {trackingLabel(promise.priority || "MEDIUM")}{" "}
                                  priority
                                </span>
                              </span>
                              {promise.dueDate && (
                                <span className="inline-flex items-center gap-1.5">
                                  <FiCalendar
                                    aria-hidden="true"
                                    className="text-cyan-300"
                                  />
                                  Due {formatPromiseDate(promise.dueDate)}
                                </span>
                              )}
                              {isContinuousPromise && (
                                <span
                                  className="inline-flex flex-wrap items-center gap-1.5"
                                  aria-label={`${trackingLabel(promise.recurrenceFrequency || "WEEKLY")} recurrence; kept ${keptCount}; missed ${missedCount}`}
                                >
                                  <span className="rounded-full bg-violet-400/15 px-2 py-0.5 font-semibold text-violet-200">
                                    {trackingLabel(
                                      promise.recurrenceFrequency || "WEEKLY",
                                    )}
                                  </span>
                                  <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 font-semibold text-emerald-300">
                                    Kept {keptCount}
                                  </span>
                                  <span className="rounded-full bg-rose-400/15 px-2 py-0.5 font-semibold text-rose-300">
                                    Missed {missedCount}
                                  </span>
                                </span>
                              )}
                            </div>

                            {!compact &&
                              isContinuousPromise &&
                              totalChecks > 0 && (
                                <div className="mt-3">
                                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                                    <span>Consistency</span>
                                    <span className="font-semibold text-slate-200">
                                      {consistency}%
                                    </span>
                                  </div>
                                  <div
                                    aria-hidden="true"
                                    className="h-1.5 overflow-hidden rounded-full bg-white/10"
                                  >
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-700"
                                      style={{ width: `${consistency}%` }}
                                    />
                                  </div>
                                </div>
                              )}

                            <div
                              className={`flex flex-wrap items-center justify-between gap-3 border-t border-white/10 ${compact ? "mt-3 pt-2.5" : "mt-4 pt-3"}`}
                            >
                              <span className="inline-flex min-w-0 items-center gap-2 text-xs text-slate-400">
                                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white">
                                  {promise.fullName ? (
                                    initialsOf(promise.fullName)
                                  ) : (
                                    <FiUser aria-hidden="true" />
                                  )}
                                </span>
                                <span className="truncate">
                                  {promise.fullName
                                    ? `Promised by ${promise.fullName}`
                                    : "A promise to yourself"}
                                </span>
                              </span>
                              {id != null && (
                                <Link
                                  to={`/promise/${id}`}
                                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-gradient-to-r hover:from-violet-500 hover:to-fuchsia-500 ${focusRing}`}
                                >
                                  View details
                                  <FiArrowUpRight
                                    aria-hidden="true"
                                    className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                  />
                                </Link>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => id != null && toggleFavorite(id)}
                            disabled={id == null}
                            aria-pressed={isFavorite}
                            aria-label={
                              isFavorite
                                ? `Remove ${promise.title} from favorites`
                                : `Prioritize ${promise.title}`
                            }
                            title={
                              isFavorite
                                ? "Remove from favorites"
                                : "Prioritize promise"
                            }
                            className={`grid size-9 shrink-0 place-items-center rounded-full transition disabled:cursor-not-allowed ${focusRing} ${isFavorite ? "bg-amber-400/20 text-amber-300 shadow-md shadow-amber-500/20 hover:bg-amber-400/30" : "bg-white/10 text-slate-400 hover:bg-amber-400/15 hover:text-amber-300"}`}
                          >
                            <FiStar
                              aria-hidden="true"
                              className={isFavorite ? "fill-current" : ""}
                            />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="flex min-h-48 flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.03] px-6 py-10 text-center">
                  <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-xl text-slate-300">
                    <FiSearch aria-hidden="true" />
                  </span>
                  <h3 className="mb-1 mt-4 text-base font-semibold text-white">
                    {normalizedQuery
                      ? `No results for “${query.trim()}”`
                      : activeDayLabel
                        ? "Nothing due on that day"
                        : `Nothing in “${activeTab.label}” yet`}
                  </h3>
                  <p className="mb-4 max-w-xs text-sm leading-6 text-slate-400">
                    No promises match what you are looking for right now.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={`rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 ${focusRing}`}
                  >
                    Reset filters
                  </button>
                </div>
              )
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.03] px-6 py-10 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-2xl text-white shadow-lg shadow-fuchsia-500/30">
                  <FiHeart aria-hidden="true" />
                </span>
                <h3 className="mb-1 mt-5 text-lg font-semibold text-white">
                  No promises yet
                </h3>
                <p className="mb-0 max-w-sm text-sm leading-6 text-slate-400">
                  Write down your first commitment and who is making it. Your
                  promises will show up here.
                </p>
              </div>
            )}
          </section>

          {/* Create form */}
          <div
            ref={formRef}
            id="new-promise"
            className={`pk-fade-up relative order-1 scroll-mt-4 lg:order-2 lg:block ${formVisible ? "block" : "hidden"}`}
            style={{ animationDelay: "150ms" }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-xl"
            />
            <section className="relative rounded-3xl bg-white p-5 pt-7 shadow-2xl shadow-violet-950/50 sm:p-7 sm:pt-9">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
              />
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">
                    New commitment
                  </span>
                  <h2 className="mb-0 mt-1 text-2xl font-bold text-slate-900">
                    Make a promise
                  </h2>
                </div>
                {promises.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    aria-label="Close the form"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 lg:hidden"
                  >
                    <FiX aria-hidden="true" />
                  </button>
                )}
                <span
                  className={`rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold text-violet-700 ${promises.length > 0 ? "hidden lg:inline-block" : ""}`}
                >
                  Takes a minute
                </span>
              </div>

              <div className="mb-5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    Required details
                    {isFormDirty && (
                      <span className="inline-flex items-center gap-1.5 text-amber-600">
                        <span className="size-1.5 rounded-full bg-amber-400" />
                        Draft not saved
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums">
                    {requiredDone} of {requiredFields.length}
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={requiredPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Form completion"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${requiredPercent}%` }}
                  />
                </div>
              </div>

              {/* Live preview */}
              <div
                aria-hidden="true"
                className="relative mb-6 overflow-hidden rounded-2xl bg-slate-950 p-4 pl-5"
              >
                <span
                  className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${priorityAccent[form.priority] || "from-violet-500 to-fuchsia-500"}`}
                />
                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Live preview
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${badgeCls} bg-white/10 text-slate-200`}>
                    {previewCategory || "Category"}
                  </span>
                  <span
                    className={`${badgeCls} bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/20`}
                  >
                    {form.promiseType === "CONTINUOUS"
                      ? "Continuous"
                      : "One-time"}
                  </span>
                </div>
                <h3
                  className={`mb-0 mt-2 truncate text-base font-semibold ${form.title ? "text-white" : "text-slate-600"}`}
                >
                  {form.title || "Your promise title"}
                </h3>
                <p
                  className={`mb-0 mt-1 line-clamp-2 text-xs leading-5 ${form.description ? "text-slate-400" : "text-slate-600"}`}
                >
                  {form.description ||
                    "Why it matters to you will appear here."}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <FiUser />
                    {form.fullName || "Who is promising?"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FiCalendar className="text-cyan-300" />
                    {previewWhen}
                  </span>
                </div>
              </div>

              <form onSubmit={savePromise} className="space-y-6">
                {/* Step 1 */}
                <div className="space-y-4">
                  <StepHeader
                    number="1"
                    title="The promise"
                    text="What are you committing to?"
                  />

                  <Field htmlFor="promise-title" label="Promise title">
                    <input
                      id="promise-title"
                      name="title"
                      value={form.title}
                      onChange={updateField}
                      placeholder="e.g. Call my mother every Sunday"
                      required
                      className={inputCls}
                    />
                  </Field>

                  <Field htmlFor="promise-description" label="Details">
                    <textarea
                      id="promise-description"
                      name="description"
                      value={form.description}
                      onChange={updateField}
                      placeholder="Why does this matter to you?"
                      rows="3"
                      required
                      className={textareaCls}
                    />
                  </Field>

                  <Field htmlFor="promise-category" label="Category">
                    <OptionPicker
                      id="promise-category"
                      placeholder="Choose a category"
                      value={form.categoryId}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          categoryId: value,
                        }))
                      }
                      options={promiseCategories}
                    />
                  </Field>
                </div>

                {/* Step 2 */}
                <section
                  className="space-y-4 rounded-2xl border border-violet-100 bg-violet-50/60 p-4 sm:p-5"
                  aria-labelledby="promise-tracking-title"
                >
                  <StepHeader
                    id="promise-tracking-title"
                    number="2"
                    title="Track it"
                    text="Choose how it repeats, how important it is, and when it is due."
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field htmlFor="promise-type" label="Promise type">
                      <OptionPicker
                        id="promise-type"
                        value={form.promiseType}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            promiseType: value,
                            recurrenceFrequency:
                              current.recurrenceFrequency || "WEEKLY",
                          }))
                        }
                        options={promiseTypes}
                      />
                      <span className="mt-2 block font-normal leading-5 text-slate-500">
                        {form.promiseType === "CONTINUOUS"
                          ? "Repeats on a schedule, so every occurrence is tracked."
                          : "A single commitment with one due date."}
                      </span>
                    </Field>

                    {form.promiseType === "CONTINUOUS" && (
                      <Field htmlFor="promise-frequency" label="Repeats">
                        <OptionPicker
                          id="promise-frequency"
                          value={form.recurrenceFrequency}
                          onChange={(value) =>
                            setForm((current) => ({
                              ...current,
                              recurrenceFrequency: value,
                            }))
                          }
                          options={recurrenceFrequencies}
                        />
                      </Field>
                    )}

                    <Field htmlFor="promise-priority" label="Priority">
                      <OptionPicker
                        id="promise-priority"
                        value={form.priority}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            priority: value,
                          }))
                        }
                        options={promisePriorities}
                      />
                    </Field>

                    {form.promiseType === "ONE_TIME" ? (
                      <Field
                        htmlFor="promise-due-date"
                        label="Due date"
                        className="sm:col-span-2"
                      >
                        <input
                          id="promise-due-date"
                          name="dueDate"
                          type="date"
                          value={form.dueDate}
                          onChange={updateField}
                          required
                          className={inputCls}
                        />
                      </Field>
                    ) : (
                      <>
                        <Field htmlFor="promise-start-date" label="Start date">
                          <input
                            id="promise-start-date"
                            name="startDate"
                            type="date"
                            value={form.startDate}
                            onChange={updateField}
                            required
                            className={inputCls}
                          />
                        </Field>
                        <Field htmlFor="promise-end-date" label="End date">
                          <input
                            id="promise-end-date"
                            name="endDate"
                            type="date"
                            value={form.endDate}
                            onChange={updateField}
                            required
                            className={inputCls}
                          />
                        </Field>
                      </>
                    )}

                    <Field
                      htmlFor="promise-deadline-hour"
                      label="Deadline hour"
                    >
                      <input
                        id="promise-deadline-hour"
                        name="dailyDeadlineHour"
                        type="number"
                        min="0"
                        max="23"
                        value={form.dailyDeadlineHour}
                        onChange={updateField}
                        placeholder="0-23"
                        className={inputCls}
                      />
                    </Field>

                    <Field
                      htmlFor="promise-deadline-minute"
                      label="Deadline minute"
                    >
                      <input
                        id="promise-deadline-minute"
                        name="dailyDeadlineMinute"
                        type="number"
                        min="0"
                        max="59"
                        value={form.dailyDeadlineMinute}
                        onChange={updateField}
                        placeholder="0-59"
                        className={inputCls}
                      />
                    </Field>

                    <Field
                      htmlFor="promise-grace-period"
                      label="Grace period (minutes)"
                    >
                      <input
                        id="promise-grace-period"
                        name="gracePeriodMinutes"
                        type="number"
                        min="0"
                        value={form.gracePeriodMinutes}
                        onChange={updateField}
                        className={inputCls}
                      />
                    </Field>

                    <Field htmlFor="promise-timezone" label="Time zone">
                      <input
                        id="promise-timezone"
                        name="timeZone"
                        value={form.timeZone}
                        onChange={updateField}
                        placeholder="Africa/Lagos"
                        className={inputCls}
                      />
                    </Field>

                    <Field
                      htmlFor="promise-notes"
                      label="Notes"
                      optional
                      className="sm:col-span-2"
                    >
                      <textarea
                        id="promise-notes"
                        name="notes"
                        value={form.notes}
                        onChange={updateField}
                        rows={3}
                        placeholder="Reminders or progress notes"
                        className={textareaCls}
                      />
                    </Field>
                  </div>
                </section>

                {/* Step 3 */}
                <section
                  className="space-y-4 rounded-2xl border border-fuchsia-100 bg-fuchsia-50/50 p-4 sm:p-5"
                  aria-labelledby="promiser-details-title"
                >
                  <StepHeader
                    id="promiser-details-title"
                    number="3"
                    title="Who is making this promise?"
                    text="Add the details of the person responsible for keeping it."
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field htmlFor="promise-name" label="Full name">
                      <span className="mt-2 flex h-11 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-slate-400 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/15">
                        <FiUser aria-hidden="true" className="mr-2 shrink-0" />
                        <input
                          id="promise-name"
                          name="fullName"
                          value={form.fullName}
                          onChange={updateField}
                          placeholder="Full name"
                          required
                          className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                        />
                      </span>
                    </Field>

                    <Field htmlFor="promise-gender" label="Gender" optional>
                      <OptionPicker
                        id="promise-gender"
                        placeholder="Select"
                        value={form.gender}
                        onChange={(value) =>
                          setForm((current) => ({ ...current, gender: value }))
                        }
                        options={genders}
                      />
                    </Field>

                    <Field htmlFor="promise-kin" label="Next of kin" optional>
                      <input
                        id="promise-kin"
                        name="nextOfKin"
                        value={form.nextOfKin}
                        onChange={updateField}
                        placeholder="Contact name"
                        className={inputCls}
                      />
                    </Field>

                    <Field htmlFor="promise-address" label="Address" optional>
                      <input
                        id="promise-address"
                        name="address"
                        value={form.address}
                        onChange={updateField}
                        placeholder="Home address"
                        className={inputCls}
                      />
                    </Field>
                  </div>
                </section>

                <button
                  type="submit"
                  disabled={isSavingPromise}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-4 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FiPlus aria-hidden="true" />
                  {isSavingPromise ? "Saving…" : "Save my promise"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      {/* Mobile floating action button */}
      {!formVisible && (
        <button
          type="button"
          onClick={openForm}
          aria-label="Make a new promise"
          className={`fixed bottom-5 right-5 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-xl shadow-fuchsia-500/40 transition hover:-translate-y-0.5 active:scale-95 lg:hidden ${focusRing}`}
        >
          <FiPlus aria-hidden="true" className="text-lg" />
          New promise
        </button>
      )}

      {/* Delete confirmation */}
      {deleteOpen && (
        <ModalShell
          tone="rose"
          icon={<FiAlertTriangle aria-hidden="true" />}
          title={
            selectedPromises.length === promises.length
              ? `Delete all ${selectedPromises.length} promises?`
              : `Delete ${selectedPromises.length} selected ${selectedPromises.length === 1 ? "promise" : "promises"}?`
          }
          subtitle="This removes the promises and their full history. It cannot be undone."
          onClose={() => setDeleteOpen(false)}
        >
          <ul className="m-0 mt-5 list-none space-y-2 p-0">
            {selectedPromises.slice(0, 3).map((promise, index) => (
              <li
                key={promise.promiseId ?? promise.id ?? index}
                className="truncate rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10"
              >
                {promise.title || "Untitled promise"}
              </li>
            ))}
            {selectedPromises.length > 3 && (
              <li className="px-1 text-xs text-slate-400">
                and {selectedPromises.length - 3} more
              </li>
            )}
          </ul>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={() => setDeleteOpen(false)}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15 ${focusRing}`}
            >
              Keep them
            </button>
            <button
              type="button"
              onClick={confirmDeleteSelected}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <FiTrash2 aria-hidden="true" /> Yes, delete
            </button>
          </div>
        </ModalShell>
      )}
    </main>
  );
}

export default Dashboard;
