import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiCheck,
  FiHeart,
  FiKey,
  FiMail,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { storeContext } from "../context/storeContext";

const fieldClass =
  "mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";
const resendDelay = 60 * 60 * 1000;

function cooldownStorageKey(email) {
  return `password-reset-resend:${email.trim().toLowerCase()}`;
}

export default function ResetPassword() {
  const { apiUrl } = useContext(storeContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sixDigitCode, setSixDigitCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    if (!codeSent || !resendAvailableAt) return undefined;

    const timerId = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timerId);
  }, [codeSent, resendAvailableAt]);

  const remainingMs = Math.max(0, resendAvailableAt - currentTime);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const countdown = `${String(Math.floor(remainingSeconds / 3600)).padStart(2, "0")}:${String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;

  async function submitRequest(event) {
    event.preventDefault();
    const storedAvailableAt = Number(
      localStorage.getItem(cooldownStorageKey(email)),
    );
    if (storedAvailableAt > Date.now()) {
      setResendAvailableAt(storedAvailableAt);
      setCodeSent(true);
      toast.info(
        "A code was already sent. You can resend it when the timer ends.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/reset/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || "Could not request a reset code.");
        return;
      }
      const availableAt = Date.now() + resendDelay;
      localStorage.setItem(cooldownStorageKey(email), String(availableAt));
      setCurrentTime(Date.now());
      setResendAvailableAt(availableAt);
      setCodeSent(true);
      toast.success(data.message || "Reset code sent. Check your email.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitReset(event) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/reset/password-reset`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          sixDigitCode,
          newPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || "Could not reset your password.");
        return;
      }
      toast.success(data.message || "Password reset successfully.");
      navigate("/login");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-[70vh] items-center justify-center overflow-hidden bg-slate-950 px-5 py-14 sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(124,58,237,0.22),transparent_38%),radial-gradient(ellipse_at_85%_80%,rgba(34,211,238,0.12),transparent_36%)]"
      />
      <section className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-white"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-lg shadow-lg shadow-fuchsia-500/30">
            <FiHeart aria-hidden="true" />
          </span>
          promise keeper
        </Link>

        <div className="relative rounded-3xl bg-white p-6 pt-8 shadow-2xl shadow-violet-950/50 sm:p-8 sm:pt-10">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-linear-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
          />
          <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">
            Account recovery
          </span>
          <h1 className="mb-0 mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {codeSent ? "Choose a new password" : "Reset your password"}
          </h1>
          <p className="mb-0 mt-2 text-sm leading-6 text-slate-500">
            {codeSent
              ? `Enter the six-digit code sent to ${email.trim()}.`
              : "Enter the email address linked to your Promise Keeper account."}
          </p>

          {!codeSent ? (
            <form onSubmit={submitRequest} className="mt-7 space-y-5">
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-slate-600"
              >
                Email address
                <span className="relative block">
                  <FiMail
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      const nextEmail = event.target.value;
                      setEmail(nextEmail);
                      const storedAvailableAt = Number(
                        localStorage.getItem(cooldownStorageKey(nextEmail)),
                      );
                      if (storedAvailableAt > Date.now()) {
                        setResendAvailableAt(storedAvailableAt);
                        setCurrentTime(Date.now());
                        setCodeSent(true);
                      }
                    }}
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    className={`${fieldClass} pl-10`}
                  />
                </span>
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Sending code..." : "Send reset code"}
                <FiArrowUpRight aria-hidden="true" />
              </button>
            </form>
          ) : (
            <form onSubmit={submitReset} className="mt-7 space-y-5">
              <label
                htmlFor="reset-code"
                className="block text-xs font-semibold text-slate-600"
              >
                Six-digit code
                <span className="relative block">
                  <FiKey
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={sixDigitCode}
                    onChange={(event) =>
                      setSixDigitCode(event.target.value.replace(/\D/g, ""))
                    }
                    placeholder="000000"
                    autoComplete="one-time-code"
                    required
                    className={`${fieldClass} pl-10 tracking-[0.3em]`}
                  />
                </span>
              </label>
              <div className="relative">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold text-slate-600"
                >
                  New password
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="At least 8 characters"
                    required
                    className={`${fieldClass} pr-12`}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewPassword((visible) => !visible)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showNewPassword}
                  className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  {showNewPassword ? (
                    <FaEyeSlash aria-hidden="true" />
                  ) : (
                    <FaEye aria-hidden="true" />
                  )}
                </button>
              </div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold text-slate-600"
              >
                Confirm new password
                <span className="relative block">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    placeholder="Re-enter your new password"
                    required
                    className={`${fieldClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showConfirmPassword}
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash aria-hidden="true" />
                    ) : (
                      <FaEye aria-hidden="true" />
                    )}
                  </button>
                </span>
              </label>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Updating password..." : "Update password"}
                <FiCheck aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCodeSent(false)}
                className="inline-flex w-full items-center justify-center gap-2 text-xs font-semibold text-violet-600 hover:text-fuchsia-600"
              >
                <FiArrowLeft aria-hidden="true" /> Use a different email
              </button>
              {remainingMs > 0 ? (
                <p
                  className="mb-0 text-center text-xs text-slate-500"
                  role="timer"
                >
                  Resend code available in {countdown}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={submitRequest}
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 text-xs font-semibold text-violet-600 hover:text-fuchsia-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Sending code..." : "Resend code"}
                </button>
              )}
            </form>
          )}

          {!codeSent && (
            <p className="mb-0 mt-6 text-center text-xs text-slate-500">
              Remembered it?{" "}
              <Link
                to="/login"
                className="font-bold text-violet-600 transition hover:text-fuchsia-600"
              >
                Back to sign in
              </Link>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
