import { useState, useContext } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { storeContext } from "../context/storeContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Spinner from "../Layout/Spinner";
import {
  FiAlertCircle,
  FiArrowUpRight,
  FiCheck,
  FiClock,
  FiHeart,
  FiLock,
  FiMail,
  FiRepeat,
  FiUser,
} from "react-icons/fi";
import { GoogleLogin } from "@react-oauth/google";

const perks = [
  {
    icon: FiHeart,
    title: "Write the promise",
    text: "Say what you are committing to and why it matters.",
    gradient: "from-violet-500 to-fuchsia-500",
    glow: "shadow-violet-500/40",
  },
  {
    icon: FiUser,
    title: "Name the promiser",
    text: "Keep each promise tied to the person making it.",
    gradient: "from-cyan-400 to-sky-500",
    glow: "shadow-cyan-500/40",
  },
  {
    icon: FiClock,
    title: "Watch it count down",
    text: "Live deadlines, reminders and a record of every promise kept.",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/40",
  },
];

const animationStyles = `
@keyframes auth-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
@keyframes auth-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes auth-bob {
  0%, 100% { transform: translateY(0) rotate(var(--rot, 0deg)); }
  50% { transform: translateY(-8px) rotate(var(--rot, 0deg)); }
}
@keyframes auth-shimmer {
  to { background-position: 200% center; }
}
.auth-fade-up { animation: auth-fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.auth-float { animation: auth-float 9s ease-in-out infinite; }
.auth-bob { animation: auth-bob 6s ease-in-out infinite; }
.auth-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: auth-shimmer 6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .auth-fade-up, .auth-float, .auth-bob, .auth-shimmer { animation: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "linear-gradient(to bottom right, black, transparent 75%)",
  WebkitMaskImage: "linear-gradient(to bottom right, black, transparent 75%)",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";
const fieldWrap =
  "mt-2 flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 text-slate-400 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/15";

// Gives a simple 0-4 score for the password strength meter. It only guides
// the person; it does not block sign-up.
function passwordStrength(value) {
  if (!value) return { score: 0, label: "", cls: "" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  const levels = [
    { label: "Too short", text: "text-rose-500", bar: "bg-rose-400" },
    { label: "Weak", text: "text-rose-500", bar: "bg-rose-400" },
    { label: "Fair", text: "text-amber-600", bar: "bg-amber-400" },
    { label: "Good", text: "text-emerald-600", bar: "bg-emerald-400" },
    { label: "Strong", text: "text-emerald-600", bar: "bg-emerald-500" },
  ];
  return { score, ...levels[score] };
}

// Reads the email out of Google's sign-in token. It is only used to remember
// which account is signed in on this device; the server still verifies the token.
function emailFromGoogleToken(credential) {
  try {
    const base64 = credential
      .split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join(""),
    );
    return JSON.parse(json).email || "";
  } catch {
    return "";
  }
}

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="auth-float absolute -left-32 -top-32 size-[32rem] rounded-full bg-violet-600/30 blur-3xl" />
      <div
        className="auth-float absolute -right-24 top-40 size-[28rem] rounded-full bg-fuchsia-600/20 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="auth-float absolute bottom-0 left-1/3 size-[28rem] rounded-full bg-cyan-500/15 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}

function Register() {
  const {
    password,
    setPassword,
    email,
    setEmail,
    setUserEmail,
    apiUrl,
    isLoading,
    setIsLoading,
    setIsAuth,
  } = useContext(storeContext);

  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const navigate = useNavigate();

  function clearForm() {
    setEmail("");
    setPassword("");
  }

  async function registerUser() {
    try {
      setIsLoading(true);
      const response = await fetch(`${apiUrl}/user/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || "registration successful");

        //navigate user to login screen
        navigate("/login");

        //clearForm
        clearForm();
      } else {
        console.log(data);
        toast.error("Registration failed. Try Again");
      }

      setIsLoading(false);
    } catch (error) {
      toast.error("Network Error. Try again");
      console.log(error);
     setIsLoading(false);
    }
  }

  // Signs the person up (or in, if the account already exists) with Google.
  async function handleGoogleSuccess(credentialResponse) {
    try {
      setIsLoading(true);
      const response = await fetch(`${apiUrl}/auth/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          googleToken: credentialResponse.credential,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        const googleEmail =
          data.email || emailFromGoogleToken(credentialResponse.credential);
        if (googleEmail) {
          localStorage.setItem("userEmail", googleEmail);
          setUserEmail(googleEmail);
        }
        localStorage.setItem("token", data.token);
        setIsAuth(true);
                if (data.isNewUser === true) {
          toast.success("Welcome to Promise Keeper!");
        } else if (data.isNewUser === false) {
          toast.info("You already have an account, so we signed you in.");
        } else {
          toast.success(data.message || "Login successful");
        }
        // The authenticated home route renders the dashboard.
        navigate("/");
      } else {
        console.log(data);
        toast.error(data.message || "Google sign-up failed. Try again");
      }
    } catch (error) {
      console.log(error);
      toast.error("Network Error. Try again");
    } finally {
      setIsLoading(false);
    }
  }

  function submitHandler(e) {
    e.preventDefault(); // prevemt form from reloading
    console.log("got here")
    registerUser(); // call registerUser function
  }

  function toggle() {
    if (showPassword) {
      setShowPassword(false);
    } else {
      setShowPassword(true);
    }
  }

  function checkCapsLock(event) {
    setCapsLockOn(Boolean(event.getModifierState?.("CapsLock")));
  }

  const strength = passwordStrength(password);

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <main className="relative grid min-h-[calc(100vh-140px)] overflow-x-clip bg-slate-950 text-slate-200 lg:grid-cols-[0.95fr_1.05fr]">
      <style>{animationStyles}</style>
      <Backdrop />

      {/* Brand side */}
      <aside className="relative hidden overflow-hidden px-10 py-10 lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={dotGridStyle}
        />

        <Link
          to="/"
          className={`relative z-10 inline-flex w-fit items-center gap-2.5 rounded-lg text-sm font-bold tracking-tight text-white ${focusRing}`}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg shadow-lg shadow-fuchsia-500/30">
            <FiHeart aria-hidden="true" />
          </span>
          promise keeper
        </Link>

        <div className="relative z-10 my-auto max-w-md py-14">
          <span className="auth-fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
            </span>
            A promise is a beginning
          </span>
          <h2
            className="auth-fade-up mb-0 mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white xl:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Show up for
            <br />
            the life you <span className="auth-shimmer">want.</span>
          </h2>
          <p
            className="auth-fade-up mb-0 mt-5 max-w-sm text-sm leading-7 text-slate-400"
            style={{ animationDelay: "160ms" }}
          >
            Make space for the intentions that matter. Your pace, your
            promises, your progress.
          </p>

          {/* What you get */}
          <ol className="m-0 mt-10 list-none space-y-3 p-0">
            {perks.map(({ icon: Icon, title, text, gradient, glow }, index) => (
              <li
                key={title}
                className="auth-fade-up flex items-center gap-4 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 backdrop-blur-md transition hover:bg-white/[0.07]"
                style={{ animationDelay: `${240 + index * 80}ms` }}
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xl text-white shadow-lg ${gradient} ${glow}`}
                >
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="mb-0.5 text-sm font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mb-0 text-xs leading-5 text-slate-400">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div
            className="auth-fade-up mt-10 flex gap-3 border-t border-white/10 pt-5"
            style={{ animationDelay: "520ms" }}
          >
            <span className="text-4xl font-bold leading-none text-fuchsia-300/70">
              “
            </span>
            <div>
              <p className="mb-2 max-w-xs text-sm leading-6 text-slate-300">
                Small steps, taken consistently, become something remarkable.
              </p>
              <span className="text-[11px] text-slate-500">
                A note to your future self
              </span>
            </div>
          </div>
        </div>

        <span className="relative z-10 inline-flex items-center gap-2 text-[11px] text-slate-500">
          <FiRepeat aria-hidden="true" /> Free to start. Your word, kept.
        </span>
      </aside>

      {/* Form side */}
      <section className="relative flex items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className={`auth-fade-up mb-8 inline-flex items-center gap-2.5 rounded-lg text-sm font-bold tracking-tight text-white lg:hidden ${focusRing}`}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg shadow-lg shadow-fuchsia-500/30">
              <FiHeart aria-hidden="true" />
            </span>
            promise keeper
          </Link>

          <div
            className="auth-fade-up relative"
            style={{ animationDelay: "120ms" }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-xl"
            />
            <div className="relative rounded-3xl bg-white p-6 pt-8 shadow-2xl shadow-violet-950/50 sm:p-8 sm:pt-10">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
              />

              <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">
                A fresh start
              </span>
              <h1 className="mb-0 mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Create your space
              </h1>
              <p className="mb-0 mt-2 text-sm text-slate-500">
                Create your account, then add a promise and the details of its
                promiser.
              </p>

              <div className="mt-7 flex justify-center">
                <GoogleLogin
                  text="signup_with"
                  onSuccess={handleGoogleSuccess}
                  onError={() =>
                    toast.error("Google sign-up could not start. Try again.")
                  }
                />
              </div>

              <div className="my-6 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
                  or with email
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <form onSubmit={submitHandler} className="space-y-5">
                <label
                  className="block text-xs font-semibold text-slate-600"
                  htmlFor="register-email"
                >
                  Email address
                  <span className={fieldWrap}>
                    <FiMail aria-hidden="true" className="shrink-0" />
                    <input
                      id="register-email"
                      type="email"
                      name="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                    />
                  </span>
                </label>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-600"
                    htmlFor="register-password"
                  >
                    Password
                    <span className={fieldWrap}>
                      <FiLock aria-hidden="true" className="shrink-0" />
                      <input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        onKeyDown={checkCapsLock}
                        onKeyUp={checkCapsLock}
                        onBlur={() => setCapsLockOn(false)}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        aria-describedby="password-strength"
                        required
                        className="min-w-0 flex-1 border-0 bg-transparent text-sm font-normal text-slate-800 outline-none placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={toggle}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        {showPassword ? (
                          <FaEyeSlash aria-hidden="true" />
                        ) : (
                          <FaEye aria-hidden="true" />
                        )}
                      </button>
                    </span>
                  </label>

                  {/* Strength meter: a guide only, it never blocks sign-up */}
                  <div id="password-strength" className="mt-3" aria-live="polite">
                    <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-1.5 rounded-full transition-colors duration-300 ${
                            strength.score >= step
                              ? strength.bar
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mb-0 mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-500">
                      <span>
                        {password
                          ? "Use 12 or more characters with a mix of letters, numbers and symbols for a stronger password."
                          : "Use 8 or more characters. A longer mix is stronger."}
                      </span>
                      {strength.label && (
                        <strong
                          className={`shrink-0 text-xs ${strength.text}`}
                        >
                          {strength.label}
                        </strong>
                      )}
                    </p>
                  </div>

                  {capsLockOn && (
                    <p
                      role="status"
                      className="mb-0 mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600"
                    >
                      <FiAlertCircle aria-hidden="true" /> Caps Lock is on
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                >
                  Create my account <FiArrowUpRight aria-hidden="true" />
                </button>
              </form>

              <p className="mb-0 mt-6 text-center text-xs text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-violet-600 transition hover:text-fuchsia-600"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <p className="mb-0 mt-7 flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <FiCheck aria-hidden="true" className="text-emerald-400" />
            Your account keeps your promises together.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register
