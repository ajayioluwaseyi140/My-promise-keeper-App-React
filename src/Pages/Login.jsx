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
  FiZap,
} from "react-icons/fi";
import { GoogleLogin } from "@react-oauth/google";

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

function MiniRing({ value }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="relative grid size-20 shrink-0 place-items-center">
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-fuchsia-500/25 blur-xl"
      />
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90">
        <defs>
          <linearGradient id="login-ring" x1="0" y1="0" x2="1" y2="1">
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
          stroke="url(#login-ring)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <strong className="block text-lg font-bold leading-none text-white">
          {value}%
        </strong>
        <span className="text-[8px] font-medium uppercase tracking-widest text-slate-400">
          kept
        </span>
      </div>
    </div>
  );
}

function Login() {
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

  async function loginUser() {
    try {
      setIsLoading(true);
      const response = await fetch(`${apiUrl}/auth/login`, {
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
        toast.success(data.message || "Login successful");

        // Keep the signed-in account email available to the profile page.
        localStorage.setItem("userEmail", email.trim());
        setUserEmail(email.trim());

        //clearForm
        clearForm();

        // set is auth to true
        setIsAuth(true);

        //set token in local storage
        localStorage.setItem("token", data.token);

        // The authenticated home route renders the dashboard.
        navigate("/");
      } else {
        console.log(data);
        toast.error(data.message || "Login failed. Try Again");
      }

      setIsLoading(false);
    } catch (error) {
      toast.error("Network Error. Try again");
      console.log(error);
      setIsLoading(false);
    }
  }

  // Signs the person in with Google (or creates their account if it is new).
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
        toast.success(
          data.isNewUser
            ? "Welcome to Promise Keeper!"
            : data.message || "Login successful",
        );
        // The authenticated home route renders the dashboard.
        navigate("/");
      } else {
        console.log(data);
        toast.error(data.message || "Google sign-in failed. Try again");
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
    console.log("got here");
    loginUser(); // call LoginUser function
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
            Good to see you again
          </span>
          <h2
            className="auth-fade-up mb-0 mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white xl:text-6xl"
            style={{ animationDelay: "80ms" }}
          >
            Keep showing
            <br />
            up for <span className="auth-shimmer">you.</span>
          </h2>
          <p
            className="auth-fade-up mb-0 mt-5 max-w-sm text-sm leading-7 text-slate-400"
            style={{ animationDelay: "160ms" }}
          >
            Sign back in to review your promises, watch your countdowns and see
            the promiser details attached to each one.
          </p>

          {/* Small product preview */}
          <div
            className="auth-fade-up relative mt-10 max-w-sm"
            style={{ animationDelay: "240ms" }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-4 inset-y-2 rounded-3xl bg-gradient-to-br from-violet-500/40 to-cyan-400/30 blur-2xl"
            />
            <div className="relative rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px">
              <div className="relative flex items-center gap-4 overflow-hidden rounded-[23px] bg-slate-950/90 p-5 backdrop-blur-xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-400 to-cyan-400"
                />
                <MiniRing value={86} />
                <div className="min-w-0">
                  <p className="mb-0 text-sm font-semibold text-white">
                    Promises kept
                  </p>
                  <p className="mb-0 mt-1 text-xs leading-5 text-slate-400">
                    You are on a roll. Keep it up!
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 ring-1 ring-cyan-400/30">
                    <FiClock aria-hidden="true" /> Due tomorrow
                  </span>
                </div>
              </div>
            </div>

            <div
              className="auth-bob absolute -right-4 -top-5 flex items-center gap-2 rounded-2xl bg-slate-900/90 px-3 py-2.5 shadow-xl shadow-black/40 ring-1 ring-white/15 backdrop-blur-xl"
              style={{ "--rot": "3deg" }}
            >
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/40">
                <FiZap aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-[11px] text-white">
                  12-day streak
                </strong>
                <small className="block text-[10px] text-slate-400">
                  Keep it going
                </small>
              </span>
            </div>
          </div>

          <div
            className="auth-fade-up mt-12 flex gap-3 border-t border-white/10 pt-5"
            style={{ animationDelay: "320ms" }}
          >
            <span className="text-4xl font-bold leading-none text-fuchsia-300/70">
              “
            </span>
            <div>
              <p className="mb-2 max-w-xs text-sm leading-6 text-slate-300">
                You don’t have to do it all. Just begin again, right where you
                are.
              </p>
              <span className="text-[11px] text-slate-500">
                A note to your future self
              </span>
            </div>
          </div>
        </div>

        <span className="relative z-10 text-[11px] text-slate-500">
          Your word, kept.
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
                Welcome back
              </span>
              <h1 className="mb-0 mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Sign in to your space
              </h1>
              <p className="mb-0 mt-2 text-sm text-slate-500">
                Pick up where you left off.
              </p>

              <div className="mt-7 flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() =>
                    toast.error("Google sign-in could not start. Try again.")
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
                  htmlFor="login-email"
                >
                  Email address
                  <span className={fieldWrap}>
                    <FiMail aria-hidden="true" className="shrink-0" />
                    <input
                      id="login-email"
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
                    htmlFor="login-password"
                  >
                    Password
                    <span className={fieldWrap}>
                      <FiLock aria-hidden="true" className="shrink-0" />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        onKeyDown={checkCapsLock}
                        onKeyUp={checkCapsLock}
                        onBlur={() => setCapsLockOn(false)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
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
                  {capsLockOn && (
                    <p
                      role="status"
                      className="mb-0 mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600"
                    >
                      <FiAlertCircle aria-hidden="true" /> Caps Lock is on
                    </p>
                  )}
                </div>

                <div className="-mt-2 text-right">
                  <Link
                    to="/reset-password"
                    className="text-xs font-semibold text-violet-600 transition hover:text-fuchsia-600"
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                >
                  Sign in <FiArrowUpRight aria-hidden="true" />
                </button>
              </form>

              <p className="mb-0 mt-6 text-center text-xs text-slate-500">
                New to Promise Keeper?{" "}
                <Link
                  to="/register"
                  className="font-bold text-violet-600 transition hover:text-fuchsia-600"
                >
                  Create an account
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
export default Login;
