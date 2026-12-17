import { useContext, useEffect, useRef, useState } from "react";
import { storeContext } from "../context/storeContext";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiHeart,
  FiLogOut,
  FiShield,
  FiZap,
} from "react-icons/fi";

const LEAVE_DELAY = 1600;

const animationStyles = `
@keyframes so-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}
@keyframes so-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes so-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes so-shimmer {
  to { background-position: 200% center; }
}
@keyframes so-fill {
  from { width: 0%; }
  to { width: 100%; }
}
@keyframes so-wave {
  0%, 100% { transform: rotate(0deg); }
  20% { transform: rotate(16deg); }
  40% { transform: rotate(-10deg); }
  60% { transform: rotate(14deg); }
  80% { transform: rotate(-6deg); }
}
.so-fade-up { animation: so-fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.so-float { animation: so-float 9s ease-in-out infinite; }
.so-bob { animation: so-bob 4s ease-in-out infinite; }
.so-wave { display: inline-block; transform-origin: 70% 70%; animation: so-wave 1.4s ease-in-out infinite; }
.so-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: so-shimmer 6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .so-fade-up, .so-float, .so-bob, .so-wave, .so-shimmer { animation: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "radial-gradient(circle at center, black, transparent 70%)",
  WebkitMaskImage: "radial-gradient(circle at center, black, transparent 70%)",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";

function daysUntil(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

function dueChip(days) {
  if (days === null) return null;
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

// Downloads a calendar reminder (.ics) for 9:00 on the promise's due date.
function downloadReminder(promise) {
  const raw = promise.dueDate;
  const match =
    typeof raw === "string" ? raw.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
  if (!match) return false;
  const start = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    9,
    0,
    0,
  );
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
    `SUMMARY:${escapeText(`Promise: ${promise.title || "Untitled promise"}`)}`,
    `DESCRIPTION:${escapeText(promise.description)}`,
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
  return true;
}

function MiniRing({ value }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center"
      role="img"
      aria-label={`${value}% of your promises kept`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-fuchsia-500/25 blur-xl"
      />
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90">
        <defs>
          <linearGradient id="signout-ring" x1="0" y1="0" x2="1" y2="1">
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
          stroke="url(#signout-ring)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <strong className="block text-xl font-bold leading-none text-white">
          {value}%
        </strong>
        <span className="text-[9px] font-medium uppercase tracking-widest text-slate-400">
          kept
        </span>
      </div>
    </div>
  );
}

function Signout() {
  const { setIsAuth, setUserEmail, userEmail, promises = [] } =
    useContext(storeContext);
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef(null);

  const activePromises = promises.filter((promise) =>
    ["PENDING", "IN_PROGRESS"].includes(promise.status),
  );
  const activeCount = activePromises.length;
  const keptCount = promises.filter(
    (promise) => promise.status === "FULFILLED",
  ).length;
  const keptRate = promises.length
    ? Math.round((keptCount / promises.length) * 100)
    : 0;

  // The promise that is due soonest, so nothing slips while you are away.
  const upNext = activePromises
    .filter((promise) => daysUntil(promise.dueDate) !== null)
    .sort((first, second) => new Date(first.dueDate) - new Date(second.dueDate))[0];
  const upNextChip = upNext ? dueChip(daysUntil(upNext.dueDate)) : null;

  function signOutHandler() {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    toast.success("Signed out successfully");
    setIsAuth(false);
    setUserEmail("");
    navigate("/login");
  }

  // Shows a short goodbye first, with a chance to change your mind.
  function startSignOut() {
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    if (reduceMotion) {
      signOutHandler();
      return;
    }
    setLeaving(true);
    leaveTimer.current = setTimeout(signOutHandler, LEAVE_DELAY);
  }

  function cancelSignOut() {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
    setLeaving(false);
  }

  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  // Escape changes your mind: it cancels a pending sign out, or goes back.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      if (leaveTimer.current) {
        clearTimeout(leaveTimer.current);
        leaveTimer.current = null;
        setLeaving(false);
      } else {
        navigate("/");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  function addReminder() {
    if (!upNext) return;
    if (downloadReminder(upNext)) {
      toast.success("Calendar reminder downloaded.");
    }
  }

  return (
    <main className="relative isolate flex min-h-[65vh] items-center justify-center overflow-hidden bg-slate-950 px-4 py-14 text-slate-200 sm:px-6">
      <style>{animationStyles}</style>

      {/* Aurora background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="so-float absolute -left-32 -top-32 size-[30rem] rounded-full bg-violet-600/30 blur-3xl" />
        <div
          className="so-float absolute -right-24 top-40 size-[26rem] rounded-full bg-fuchsia-600/20 blur-3xl"
          style={{ animationDelay: "-3s" }}
        />
        <div
          className="so-float absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-cyan-500/15 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />
        <div className="absolute inset-0 opacity-60" style={dotGridStyle} />
      </div>

      <section className="so-fade-up relative w-full max-w-lg">
        <div
          aria-hidden="true"
          className="absolute inset-x-6 inset-y-3 rounded-[2.5rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-2xl"
        />

        <div className="relative rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px">
          <div className="relative overflow-hidden rounded-[23px] bg-slate-950/90 p-6 backdrop-blur-xl sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl"
            />

            {leaving ? (
              /* Goodbye moment */
              <div
                className="so-fade-up relative py-6 text-center"
                role="status"
                aria-live="polite"
              >
                <span className="so-wave text-6xl" aria-hidden="true">
                  👋
                </span>
                <h1 className="mb-0 mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  See you <span className="so-shimmer">soon.</span>
                </h1>
                <p className="mx-auto mb-0 mt-3 max-w-xs text-sm leading-6 text-slate-400">
                  Signing you out. Your promises are safe and waiting for you.
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-7 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400"
                    style={{
                      animation: `so-fill ${LEAVE_DELAY}ms linear forwards`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  autoFocus
                  onClick={cancelSignOut}
                  className={`mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
                >
                  <FiArrowLeft aria-hidden="true" />
                  Changed my mind
                </button>
              </div>
            ) : (
              <div className="relative">
                <div className="so-bob mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-3xl text-white shadow-xl shadow-fuchsia-500/30 ring-8 ring-white/5">
                  <FiHeart aria-hidden="true" />
                </div>

                <div className="text-center">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                    <FiShield aria-hidden="true" /> Your space, your choice
                  </span>
                  <h1 className="mb-0 mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    Taking a little <span className="so-shimmer">break?</span>
                  </h1>
                  <p className="mx-auto mb-0 mt-3 max-w-sm text-sm leading-6 text-slate-400">
                    Are you sure you want to sign out? Your promises and their
                    promiser details will be here when you come back.
                  </p>
                </div>

                {/* Before you go */}
                <div className="mt-7 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10 sm:p-5">
                  {userEmail && (
                    <div className="mb-4 border-b border-white/10 pb-3">
                      <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                        Signing out of
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-white">
                        {userEmail}
                      </span>
                    </div>
                  )}

                  {promises.length > 0 ? (
                    <>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                        Before you go
                      </span>
                      <div className="mt-3 flex items-center gap-4">
                        <MiniRing value={keptRate} />
                        <div className="grid flex-1 grid-cols-2 gap-2">
                          <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-slate-500">
                              <FiClock
                                aria-hidden="true"
                                className="text-cyan-300"
                              />
                              Active
                            </span>
                            <strong className="mt-1 block text-xl font-bold leading-none text-white">
                              {activeCount}
                            </strong>
                          </div>
                          <div className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-slate-500">
                              <FiCheckCircle
                                aria-hidden="true"
                                className="text-emerald-300"
                              />
                              Kept
                            </span>
                            <strong className="mt-1 block text-xl font-bold leading-none text-emerald-300">
                              {keptCount}
                            </strong>
                          </div>
                        </div>
                      </div>

                      {upNext && (
                        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-lg text-white shadow-lg shadow-amber-500/30">
                              <FiZap aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                                Up next
                              </span>
                              <span className="block truncate text-sm font-semibold text-white">
                                {upNext.title || "Untitled promise"}
                              </span>
                              {upNextChip && (
                                <span
                                  className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${upNextChip.cls}`}
                                >
                                  <FiClock aria-hidden="true" />
                                  {upNextChip.label}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={addReminder}
                            className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
                          >
                            <FiCalendar aria-hidden="true" /> Add reminder
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mb-0 text-sm text-slate-400">
                      You have no promises yet. Whenever you come back, your
                      first one will be waiting to be made.
                    </p>
                  )}

                  <ul className="m-0 mt-4 list-none space-y-1.5 border-t border-white/10 p-0 pt-3 text-xs text-slate-400">
                    <li className="flex items-center gap-2">
                      <FiCheck
                        aria-hidden="true"
                        className="shrink-0 text-emerald-400"
                      />
                      Everything is saved to your account
                    </li>
                    <li className="flex items-center gap-2">
                      <FiCheck
                        aria-hidden="true"
                        className="shrink-0 text-emerald-400"
                      />
                      Sign back in any time to pick up where you left off
                    </li>
                  </ul>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                  <Link
                    to="/"
                    autoFocus
                    className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 ${focusRing}`}
                  >
                    <FiArrowLeft aria-hidden="true" />
                    Stay a little longer
                  </Link>
                  <button
                    type="button"
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                    onClick={startSignOut}
                  >
                    <FiLogOut aria-hidden="true" />
                    Sign out
                  </button>
                </div>

                <p className="mb-0 mt-6 text-center text-xs text-slate-500">
                  The person behind every promise matters.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
export default Signout;
