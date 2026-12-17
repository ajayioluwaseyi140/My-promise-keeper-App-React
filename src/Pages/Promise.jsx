import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiArrowUpRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiFlag,
  FiGlobe,
  FiHeart,
  FiLink,
  FiMapPin,
  FiRepeat,
  FiShare2,
  FiTrash2,
  FiUser,
  FiX,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { storeContext } from "../context/storeContext";
import { promiseCategories } from "../data/promiseCategories";
import OptionPicker from "../components/OptionPicker";
import Spinner from "../Layout/Spinner";
import { promiseApi } from "../services/promiseApi";
import {
  dateInputValue,
  dateToApiValue,
  formatPromiseDate,
  priorityBadgeClasses,
  promisePriorities,
  promiseStatuses,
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

const emptyForm = {
  title: "",
  fullName: "",
  gender: "",
  description: "",
  nextOfKin: "",
  address: "",
  categoryId: "",
  status: "PENDING",
  priority: "MEDIUM",
  dueDate: "",
  startDate: "",
  endDate: "",
  notes: "",
  promiseType: "ONE_TIME",
  recurrenceFrequency: "WEEKLY",
};

/* Shared style tokens */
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
const pillBtn =
  "inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white";
const spotlightLayerCls =
  "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100";
const spotlightStyle = {
  background:
    "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(167,139,250,0.16), transparent 60%)",
};

const HISTORY_LIMIT = 6;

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
  background-image: linear-gradient(90deg, #ffffff, #e9d5ff, #a5f3fc, #ffffff);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: pk-shimmer 8s linear infinite;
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

const historyFilters = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "kept", label: "Kept" },
  { id: "missed", label: "Missed" },
];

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

function initialsOf(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function daysUntil(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

function countdownInfo(days) {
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

function elapsedPercent(createdAt, dueDate) {
  const start = new Date(createdAt).getTime();
  const end = new Date(dueDate).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.max(
    0,
    Math.min(100, Math.round(((Date.now() - start) / (end - start)) * 100)),
  );
}

function isMissedStatus(status) {
  return status === "MISSED" || status === "CANCELLED";
}

function occurrenceOutcome(status) {
  if (status === "FULFILLED") return "Kept";
  if (isMissedStatus(status)) return "Missed";
  return trackingLabel(status);
}

function occurrenceDot(status) {
  if (status === "FULFILLED") {
    return "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]";
  }
  if (isMissedStatus(status)) {
    return "bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.7)]";
  }
  return "bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.7)]";
}

function stripColor(status) {
  if (status === "FULFILLED") return "bg-emerald-400";
  if (isMissedStatus(status)) return "bg-rose-400";
  return "bg-white/20 ring-1 ring-cyan-300/60";
}

function streakInfo(list) {
  const resolved = list.filter(
    (occurrence) =>
      occurrence.status === "FULFILLED" || isMissedStatus(occurrence.status),
  );
  let current = 0;
  for (let index = resolved.length - 1; index >= 0; index -= 1) {
    if (resolved[index].status === "FULFILLED") current += 1;
    else break;
  }
  let longest = 0;
  let run = 0;
  resolved.forEach((occurrence) => {
    if (occurrence.status === "FULFILLED") {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  });
  return { current, longest };
}

function localDateKey(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Builds a week-by-week calendar map (Sunday to Saturday columns).
function buildHeatmap(list) {
  const byDate = {};
  list.forEach((occurrence) => {
    const match =
      typeof occurrence.dueDate === "string"
        ? occurrence.dueDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
        : null;
    if (match) byDate[`${match[1]}-${match[2]}-${match[3]}`] = occurrence;
  });
  const keys = Object.keys(byDate).sort();
  if (!keys.length) return null;

  const parse = (key) => {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(
    Math.max(parse(keys[keys.length - 1]).getTime(), today.getTime()),
  );
  end.setDate(end.getDate() + (6 - end.getDay()));
  const start = parse(keys[0]);
  start.setDate(start.getDate() - start.getDay());

  const maxDays = 26 * 7;
  let totalDays = Math.round((end - start) / 86400000) + 1;
  if (totalDays > maxDays) {
    start.setTime(end.getTime());
    start.setDate(start.getDate() - (maxDays - 1));
    totalDays = maxDays;
  }

  const cells = Array.from({ length: totalDays }, (_, offset) => {
    const date = new Date(start);
    date.setDate(start.getDate() + offset);
    const key = localDateKey(date);
    return { key, date, occurrence: byDate[key] || null };
  });
  return { cells, todayKey: localDateKey(today) };
}

function heatCellColor(occurrence) {
  if (!occurrence) return "bg-white/[0.05]";
  if (occurrence.status === "FULFILLED") return "bg-emerald-400";
  if (isMissedStatus(occurrence.status)) return "bg-rose-400";
  return "bg-cyan-300/40 ring-1 ring-cyan-300/70";
}

// Works out when the next deadline is. Uses the exact deadline when the
// occurrence has one, otherwise the end of the due date.
function deadlineInfo(promise, activeOccurrence) {
  if (activeOccurrence?.deadlineAt) {
    const exact = new Date(activeOccurrence.deadlineAt);
    if (!Number.isNaN(exact.getTime())) {
      const grace = activeOccurrence.graceDeadline
        ? new Date(activeOccurrence.graceDeadline)
        : null;
      return {
        target: exact,
        eventStart: exact,
        grace: grace && !Number.isNaN(grace.getTime()) ? grace : null,
      };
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
    grace: null,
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

function CountdownBanner({ deadline, scopeLabel, onAddToCalendar }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const targetTime = deadline.target.getTime();
  const graceTime = deadline.grace ? deadline.grace.getTime() : null;
  let mode = "ontime";
  let remaining = targetTime - now;
  if (remaining < 0) {
    if (graceTime && graceTime > now) {
      mode = "grace";
      remaining = graceTime - now;
    } else {
      mode = "overdue";
      remaining = -remaining;
    }
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const units = [
    { label: "Days", value: Math.floor(totalSeconds / 86400) },
    { label: "Hours", value: Math.floor((totalSeconds % 86400) / 3600) },
    { label: "Minutes", value: Math.floor((totalSeconds % 3600) / 60) },
    { label: "Seconds", value: totalSeconds % 60 },
  ];

  const modes = {
    ontime: {
      frame: "from-cyan-400/60 via-violet-500/50 to-fuchsia-500/60",
      eyebrow: "text-cyan-300",
      title: "Time remaining",
      text: `until ${scopeLabel}`,
      tile: "bg-white/5 text-white ring-white/10",
    },
    grace: {
      frame: "from-amber-400/70 via-orange-400/50 to-rose-400/60",
      eyebrow: "text-amber-300",
      title: "Grace period",
      text: "The deadline has passed. Fulfill it before the grace period ends.",
      tile: "bg-amber-400/10 text-amber-100 ring-amber-400/25",
    },
    overdue: {
      frame: "from-rose-500/70 via-rose-400/50 to-orange-400/60",
      eyebrow: "text-rose-300",
      title: "Overdue by",
      text: "Mark it as fulfilled or missed to keep your record accurate.",
      tile: "bg-rose-400/10 text-rose-100 ring-rose-400/25",
    },
  };
  const style = modes[mode];
  const spoken = `${units[0].value} days, ${units[1].value} hours, ${units[2].value} minutes`;

  return (
    <section
      aria-label="Countdown"
      className={`pk-fade-up mt-4 rounded-3xl bg-gradient-to-r p-px ${style.frame}`}
      style={{ animationDelay: "240ms" }}
    >
      <div className="flex flex-col gap-5 rounded-[23px] bg-slate-950/90 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-xl text-white ring-1 ring-white/10">
            <FiClock aria-hidden="true" />
          </span>
          <div>
            <span
              className={`text-[11px] font-bold uppercase tracking-widest ${style.eyebrow}`}
            >
              {style.title}
            </span>
            <p className="mb-0 mt-1 max-w-sm text-sm leading-5 text-slate-300">
              {style.text}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            role="timer"
            aria-label={spoken}
            className="grid grid-cols-4 gap-2"
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                aria-hidden="true"
                className={`min-w-[3.75rem] rounded-xl px-2 py-2.5 text-center ring-1 sm:min-w-[4.25rem] ${style.tile}`}
              >
                <strong className="block text-2xl font-bold leading-none tabular-nums sm:text-3xl">
                  {String(unit.value).padStart(2, "0")}
                </strong>
                <span className="mt-1 block text-[10px] font-medium uppercase tracking-widest opacity-70">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={onAddToCalendar}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
          >
            <FiCalendar aria-hidden="true" /> Add to calendar
          </button>
        </div>
      </div>
    </section>
  );
}

function Journey({ promise }) {
  const status = promise.status;
  const dueDays = daysUntil(promise.dueDate);
  const isFulfilled = status === "FULFILLED";
  const isMissed = isMissedStatus(status);
  const dueOverdue = !isFulfilled && dueDays !== null && dueDays < 0;

  const steps = [
    {
      title: "Promise made",
      value: promise.createdAt
        ? formatPromiseDate(promise.createdAt)
        : "Recorded",
      tone: "done",
    },
    {
      title: "Due",
      value: promise.dueDate
        ? formatPromiseDate(promise.dueDate)
        : "No due date",
      tone: isFulfilled ? "done" : dueOverdue ? "bad" : "current",
    },
    {
      title: isMissed ? "Missed" : isFulfilled ? "Fulfilled" : "Outcome",
      value: isFulfilled
        ? promise.completedAt
          ? formatPromiseDate(promise.completedAt)
          : "Promise kept"
        : isMissed
          ? "Not kept in time"
          : "Awaiting",
      tone: isFulfilled ? "done" : isMissed ? "bad" : "pending",
    },
  ];

  const toneClasses = {
    done: {
      dot: "bg-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(52,211,153,0.6)]",
      card: "ring-emerald-400/25 bg-emerald-400/[0.06]",
    },
    current: {
      dot: "bg-cyan-300 text-slate-950 shadow-[0_0_14px_rgba(103,232,249,0.6)]",
      card: "ring-cyan-300/30 bg-cyan-300/[0.06]",
    },
    bad: {
      dot: "bg-rose-400 text-slate-950 shadow-[0_0_14px_rgba(251,113,133,0.6)]",
      card: "ring-rose-400/25 bg-rose-400/[0.06]",
    },
    pending: {
      dot: "bg-white/10 text-slate-400",
      card: "ring-white/10 bg-white/[0.03]",
    },
  };

  return (
    <section
      className={`${glass} pk-fade-up rounded-3xl p-5 sm:p-7`}
      aria-labelledby="journey-title"
      style={{ animationDelay: "180ms" }}
    >
      <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
        The journey
      </span>
      <h3
        id="journey-title"
        className="mb-0 mt-1 text-lg font-bold text-white sm:text-xl"
      >
        From promise to outcome
      </h3>
      <ol className="m-0 mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 ring-1 ${toneClasses[step.tone].card}`}
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${toneClasses[step.tone].dot}`}
            >
              {step.tone === "done" ? (
                <FiCheckCircle aria-hidden="true" />
              ) : step.tone === "bad" ? (
                <FiX aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                {step.title}
              </span>
              <span className="mt-0.5 block truncate text-sm font-semibold text-slate-100">
                {step.value}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CalendarMap({ heatmap }) {
  const { cells, todayKey } = heatmap;
  return (
    <div>
      <div className="-mx-1 overflow-x-auto px-1 pb-2">
        <div
          role="img"
          aria-label="Calendar map showing the outcome of each occurrence by date"
          className="grid w-max grid-flow-col grid-rows-7 gap-1"
        >
          {cells.map((cell) => (
            <span
              key={cell.key}
              title={`${cell.date.toLocaleDateString(undefined, {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}${cell.occurrence ? ` · ${occurrenceOutcome(cell.occurrence.status)}` : ""}`}
              className={`size-3.5 rounded-[4px] transition hover:scale-125 sm:size-4 ${heatCellColor(cell.occurrence)} ${cell.key === todayKey ? "outline outline-2 outline-offset-1 outline-white/70" : ""}`}
            />
          ))}
        </div>
      </div>
      <p className="mb-0 mt-2 text-[11px] text-slate-500">
        Each column is a week, from Sunday to Saturday. Today is outlined.
      </p>
    </div>
  );
}

function Promise() {
  const {
    token,
    apiUrl,
    isLoading,
    setIsLoading,
    getAllPromises,
    setPromises,
  } = useContext(storeContext);
  const { promiseId } = useParams();
  const navigate = useNavigate();
  const [promise, setPromise] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formBaseline, setFormBaseline] = useState(null);
  const [isSavingChanges, setIsSavingChanges] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [historyFilter, setHistoryFilter] = useState("all");
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [trackerView, setTrackerView] = useState("strip");
  const [celebrate, setCelebrate] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [correction, setCorrection] = useState(null);
  const [correctionReason, setCorrectionReason] = useState("");
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const heroRef = useRef(null);
  const isSavingChangesRef = useRef(false);
  const isCompletingRef = useRef(false);

  const isDirty =
    isEditing &&
    formBaseline !== null &&
    JSON.stringify(form) !== JSON.stringify(formBaseline);

  useEffect(() => {
    let isMounted = true;

    async function getPromise() {
      setIsLoading(true);
      try {
        const loadedPromise = await promiseApi.getOne(apiUrl, token, promiseId);
        if (isMounted) setPromise(loadedPromise);
      } catch (error) {
        console.error(error);
        toast.error(error.message || "Network error. Please try again.");
      } finally {
        setIsLoading(false);
        if (isMounted) setHasLoaded(true);
      }
    }

    getPromise();
    return () => {
      isMounted = false;
    };
  }, [apiUrl, promiseId, setIsLoading, token]);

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
  }, [hasLoaded, isLoading, promise]);

  // Warns before leaving the page with unsaved edits.
  useEffect(() => {
    if (!isDirty) return undefined;
    function onBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Keyboard shortcuts: E edits the promise, Esc cancels editing.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (deleteOpen || correction || discardOpen) return;
      const target = event.target;
      const tag = target?.tagName;
      if (
        ["INPUT", "TEXTAREA", "SELECT"].includes(tag) ||
        target?.isContentEditable
      ) {
        return;
      }
      if ((event.key === "e" || event.key === "E") && promise && !isEditing) {
        event.preventDefault();
        startEditing();
      } else if (event.key === "Escape" && isEditing) {
        requestCancelEdit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promise, isEditing, isDirty, deleteOpen, correction, discardOpen]);

  async function refreshPromise() {
    const refreshedPromise = await promiseApi.getOne(apiUrl, token, promiseId);
    setPromise(refreshedPromise);
    await getAllPromises();
    return refreshedPromise;
  }

  async function completeOccurrence(occurrenceId = null) {
    if (isCompletingRef.current) return;
    const targetOccurrenceId =
      occurrenceId ||
      (Array.isArray(promise?.occurrences)
        ? promise.occurrences.find((occurrence) =>
            ["PENDING", "IN_PROGRESS"].includes(occurrence.status),
          )?.id
        : null) ||
      null;

    if (!targetOccurrenceId) {
      toast.error("There is no active occurrence to fulfill right now.");
      return;
    }

    isCompletingRef.current = true;
    setIsCompleting(true);
    try {
      const data = await promiseApi.complete(
        apiUrl,
        token,
        promiseId,
        targetOccurrenceId,
      );
      await refreshPromise();
      toast.success(data.message || "Promise occurrence marked as fulfilled.");
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 3400);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not fulfill this occurrence.");
      if (error.status === 409 || error.status >= 400) {
        try {
          await refreshPromise();
        } catch (refreshError) {
          console.error(refreshError);
        }
      }
    } finally {
      isCompletingRef.current = false;
      setIsCompleting(false);
    }
  }

  async function markOccurrenceMissed(occurrenceId) {
    if (!occurrenceId) return;

    try {
      const data = await promiseApi.missOccurrence(
        apiUrl,
        token,
        promiseId,
        occurrenceId,
      );
      await refreshPromise();
      toast.success(data.message || "Occurrence marked as missed.");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not mark this occurrence as missed.");
      await refreshPromise().catch(() => undefined);
    }
  }

  function openCorrection(occurrence, number) {
    if (!occurrence?.id) return;
    setCorrectionReason("");
    setCorrection({
      id: occurrence.id,
      number,
      dueDate: occurrence.dueDate,
    });
  }

  function closeCorrection() {
    setCorrection(null);
    setCorrectionReason("");
  }

  async function submitCorrection(event) {
    event.preventDefault();
    if (!correction || isCorrecting) return;

    const reason = correctionReason.trim();
    if (!reason) {
      toast.error("A correction reason is required.");
      return;
    }

    setIsCorrecting(true);
    try {
      const data = await promiseApi.correctOccurrence(
        apiUrl,
        token,
        promiseId,
        correction.id,
        reason,
      );
      await refreshPromise();
      toast.success(
        data.message || "Missed occurrence corrected successfully.",
      );
      closeCorrection();
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Could not correct this missed occurrence.");
      await refreshPromise().catch(() => undefined);
    } finally {
      setIsCorrecting(false);
    }
  }

  function copyText(text, successMessage) {
    if (!navigator.clipboard?.writeText) {
      toast.error("Copying is not supported in this browser.");
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(successMessage))
      .catch(() => toast.error("Could not copy to the clipboard."));
  }

  function copyLink() {
    copyText(window.location.href, "Link copied.");
  }

  async function sharePromise() {
    if (!promise) return;
    const url = window.location.href;
    const text = [
      `Promise: ${promise.title || "Untitled promise"}`,
      promise.fullName ? `By ${promise.fullName}` : null,
      promise.dueDate ? `Due ${formatPromiseDate(promise.dueDate)}` : null,
      `Status: ${trackingLabel(promise.status)}`,
    ]
      .filter(Boolean)
      .join("\n");

    if (navigator.share) {
      try {
        await navigator.share({
          title: promise.title || "Promise",
          text,
          url,
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    copyText(`${text}\n${url}`, "Summary copied.");
  }

  function startEditing() {
    if (!promise) return;
    const nextForm = {
      title: promise.title || "",
      fullName: promise.fullName || "",
      gender: promise.gender || "",
      description: promise.description || "",
      nextOfKin: promise.nextOfKin || "",
      address: promise.address || "",
      categoryId: String(promise.categoryId ?? promise.category?.id ?? ""),
      status: ["PENDING", "IN_PROGRESS"].includes(promise.status)
        ? promise.status
        : "PENDING",
      priority: promise.priority || "MEDIUM",
      dueDate: dateInputValue(promise.dueDate),
      startDate: dateInputValue(promise.startDate),
      endDate: dateInputValue(promise.endDate),
      notes: promise.notes || "",
      promiseType: promise.promiseType || "ONE_TIME",
      recurrenceFrequency: promise.recurrenceFrequency || "WEEKLY",
    };
    setForm(nextForm);
    setFormBaseline(nextForm);
    setIsEditing(true);
  }

  function requestCancelEdit() {
    if (isDirty) {
      setDiscardOpen(true);
    } else {
      setIsEditing(false);
    }
  }

  function discardChanges() {
    setDiscardOpen(false);
    setIsEditing(false);
  }

  const updateField = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  async function saveChanges(event) {
    event.preventDefault();
    if (isSavingChangesRef.current) return;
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
    }

    isSavingChangesRef.current = true;
    setIsSavingChanges(true);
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
        notes: form.notes,
        promiseId: Number(promise.promiseId ?? promise.id ?? promiseId),
        ...(["PENDING", "IN_PROGRESS"].includes(promise.status)
          ? { status: form.status }
          : {}),
      };
      const data = await promiseApi.update(apiUrl, token, payload);
      const updatedPromise =
        data.promise || (await promiseApi.getOne(apiUrl, token, promiseId));
      setPromise(updatedPromise);
      setPromises((items) =>
        items.map((item) =>
          String(item.promiseId ?? item.id) ===
          String(promise.promiseId ?? promise.id ?? promiseId)
            ? updatedPromise
            : item,
        ),
      );
      setIsEditing(false);
      toast.success(data.message || "Promise updated.");
      getAllPromises().catch((error) => {
        console.error(error);
        toast.error("Promise updated, but the list could not be refreshed.");
      });
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Network error. Please try again.");
    } finally {
      isSavingChangesRef.current = false;
      setIsSavingChanges(false);
    }
  }

  async function deletePromise() {
    setIsLoading(true);
    try {
      const data = await promiseApi.remove(apiUrl, token, promiseId);

      setPromises((items) =>
        items.filter(
          (item) => String(item.promiseId ?? item.id) !== String(promiseId),
        ),
      );
      toast.success(data.message || "Promise deleted.");
      navigate("/", { replace: true });
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function confirmDelete() {
    setDeleteOpen(false);
    deletePromise();
  }

  if (isLoading || !hasLoaded) return <Spinner />;

  if (!promise) {
    return (
      <main className="relative flex min-h-[65vh] items-center justify-center overflow-x-clip bg-slate-950 px-4 py-12">
        <style>{animationStyles}</style>
        <Backdrop />
        <section
          className={`${glass} pk-fade-up relative w-full max-w-lg rounded-3xl px-6 py-10 text-center sm:px-10`}
        >
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-2xl text-white shadow-lg shadow-fuchsia-500/30">
            <FiHeart aria-hidden="true" />
          </span>
          <h1 className="mb-0 mt-5 text-3xl font-bold text-white">
            Promise not found
          </h1>
          <p className="mx-auto mb-0 mt-2 max-w-sm text-sm leading-6 text-slate-400">
            This promise may have been removed, or the link may be out of date.
          </p>
          <Link
            to="/"
            className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 ${focusRing}`}
          >
            <FiArrowLeft aria-hidden="true" /> Back to my promises
          </Link>
        </section>
      </main>
    );
  }

  const categoryName =
    promiseCategories.find(
      (category) => category.id === Number(promise.categoryId),
    )?.name ||
    promise.category?.name ||
    "Other";
  const isContinuous = promise.promiseType === "CONTINUOUS";
  const isActive = ["PENDING", "IN_PROGRESS"].includes(promise.status);
  const occurrences = [
    ...(Array.isArray(promise.occurrences) ? promise.occurrences : []),
  ].sort(
    (first, second) =>
      new Date(first.dueDate || 0).getTime() -
      new Date(second.dueDate || 0).getTime(),
  );
  const activeOccurrence = occurrences.find((occurrence) =>
    ["PENDING", "IN_PROGRESS"].includes(occurrence.status),
  );
  const activeOccurrenceId = activeOccurrence?.id || null;
  const canFulfill = Boolean(activeOccurrenceId);
  const keptCount = Number(
    promise.fulfilledCount ??
      occurrences.filter((occurrence) => occurrence.status === "FULFILLED")
        .length,
  );
  const missedCount = Number(
    promise.cancelledCount ??
      occurrences.filter((occurrence) => isMissedStatus(occurrence.status))
        .length,
  );
  const resolvedCount = keptCount + missedCount;
  const fulfillmentRate = resolvedCount
    ? Math.round((keptCount / resolvedCount) * 100)
    : 0;
  const streak = streakInfo(occurrences);
  const heatmap = isContinuous ? buildHeatmap(occurrences) : null;

  const daysLeft = isActive ? daysUntil(promise.dueDate) : null;
  const countdown = isActive ? countdownInfo(daysLeft) : null;
  const nextOccurrenceChip =
    isContinuous && activeOccurrence
      ? countdownInfo(daysUntil(activeOccurrence.dueDate))
      : null;
  const headerChip = countdown || nextOccurrenceChip;
  const deadline = isActive ? deadlineInfo(promise, activeOccurrence) : null;

  function addToCalendar() {
    if (!deadline) return;
    downloadCalendarEvent({
      title: promise.title || "Untitled promise",
      description: promise.description || "",
      start: deadline.eventStart,
    });
    toast.success("Calendar reminder downloaded.");
  }

  const indexedOccurrences = occurrences.map((occurrence, index) => ({
    occurrence,
    number: index + 1,
  }));
  const historyCounts = {
    all: indexedOccurrences.length,
    upcoming: indexedOccurrences.filter(({ occurrence }) =>
      ["PENDING", "IN_PROGRESS"].includes(occurrence.status),
    ).length,
    kept: indexedOccurrences.filter(
      ({ occurrence }) => occurrence.status === "FULFILLED",
    ).length,
    missed: indexedOccurrences.filter(({ occurrence }) =>
      isMissedStatus(occurrence.status),
    ).length,
  };
  const visibleOccurrences = indexedOccurrences.filter(({ occurrence }) => {
    if (historyFilter === "upcoming") {
      return ["PENDING", "IN_PROGRESS"].includes(occurrence.status);
    }
    if (historyFilter === "kept") return occurrence.status === "FULFILLED";
    if (historyFilter === "missed") return isMissedStatus(occurrence.status);
    return true;
  });
  const shownOccurrences = historyExpanded
    ? visibleOccurrences
    : visibleOccurrences.slice(-HISTORY_LIMIT);
  const hiddenOccurrenceCount =
    visibleOccurrences.length - shownOccurrences.length;

  const stats = isContinuous
    ? [
        {
          label: "Kept",
          value: keptCount,
          icon: FiCheckCircle,
          gradient: "from-emerald-400 to-teal-500",
          glow: "shadow-emerald-500/40",
        },
        {
          label: "Missed",
          value: missedCount,
          icon: FiX,
          gradient: "from-rose-500 to-orange-400",
          glow: "shadow-rose-500/40",
        },
        {
          label: "Current streak",
          value: streak.current,
          icon: FiZap,
          gradient: "from-amber-400 to-orange-500",
          glow: "shadow-amber-500/40",
          note: `Best: ${streak.longest}`,
        },
        {
          label: "Occurrences",
          value: occurrences.length,
          icon: FiRepeat,
          gradient: "from-violet-500 to-fuchsia-500",
          glow: "shadow-violet-500/40",
        },
      ]
    : [
        {
          label: "Days left",
          value: daysLeft !== null && daysLeft >= 0 ? daysLeft : null,
          text: !isActive
            ? trackingLabel(promise.status)
            : daysLeft === null
              ? "No due date"
              : "Overdue",
          icon: FiClock,
          gradient: "from-cyan-400 to-sky-500",
          glow: "shadow-cyan-500/40",
        },
        {
          label: "Priority",
          text: trackingLabel(promise.priority || "MEDIUM"),
          icon: FiFlag,
          gradient: "from-rose-500 to-orange-400",
          glow: "shadow-rose-500/40",
        },
        {
          label: "Status",
          text: trackingLabel(promise.status),
          icon: FiCheckCircle,
          gradient: "from-emerald-400 to-teal-500",
          glow: "shadow-emerald-500/40",
        },
        {
          label: "Category",
          text: categoryName,
          icon: FiHeart,
          gradient: "from-violet-500 to-fuchsia-500",
          glow: "shadow-violet-500/40",
        },
      ];

  // Hero gauge: kept rate for continuous, time elapsed for one-time.
  let gauge;
  if (isContinuous) {
    gauge = {
      value: fulfillmentRate,
      label: "Fulfillment rate",
      colors: ["#34d399", "#22d3ee", "#a78bfa"],
      id: "gauge-rate",
      big: resolvedCount ? (
        <CountUp value={fulfillmentRate} suffix="%" />
      ) : (
        "–"
      ),
      small: "kept",
      title: "Fulfillment rate",
      text: resolvedCount
        ? `${keptCount} of ${resolvedCount} resolved occurrences kept.`
        : "No resolved occurrences yet.",
    };
  } else if (isActive && promise.dueDate) {
    gauge = {
      value: elapsedPercent(promise.createdAt, promise.dueDate),
      label: "Time elapsed until the due date",
      colors: ["#fbbf24", "#f472b6", "#a78bfa"],
      id: "gauge-time",
      big:
        daysLeft === null ? (
          "–"
        ) : daysLeft < 0 ? (
          <CountUp value={-daysLeft} suffix="d" />
        ) : daysLeft === 0 ? (
          "Today"
        ) : (
          <CountUp value={daysLeft} />
        ),
      small: daysLeft !== null && daysLeft < 0 ? "overdue" : "days left",
      title: "Time to the due date",
      text: `Due ${formatPromiseDate(promise.dueDate)}.`,
    };
  } else {
    gauge = {
      value: promise.status === "FULFILLED" ? 100 : 0,
      label: "Promise outcome",
      colors: ["#34d399", "#22d3ee", "#a78bfa"],
      id: "gauge-done",
      big:
        promise.status === "FULFILLED" ? (
          <FiCheckCircle aria-hidden="true" className="mx-auto text-3xl" />
        ) : (
          "–"
        ),
      small: trackingLabel(promise.status),
      title: trackingLabel(promise.status),
      text: promise.completedAt
        ? `Completed ${formatPromiseDate(promise.completedAt)}.`
        : "This promise is no longer active.",
    };
  }

  const barVisible = showBar && !isEditing;

  return (
    <main
      className={`relative min-h-[65vh] overflow-x-clip bg-slate-950 px-4 py-6 text-slate-200 sm:px-6 sm:py-10 lg:px-8 ${canFulfill && !isEditing ? "pb-28 lg:pb-10" : ""}`}
    >
      <style>{animationStyles}</style>
      <Backdrop />
      {celebrate && <Confetti />}

      <div className="relative mx-auto max-w-6xl">
        {/* Slim bar that follows you once the hero scrolls away */}
        <div className="sticky top-3 z-40 h-0">
          <div
            className={`absolute inset-x-0 top-0 transition duration-300 ${barVisible ? "visible translate-y-0 opacity-100" : "invisible -translate-y-4 opacity-0"}`}
          >
            <div className="flex items-center gap-3 rounded-2xl bg-slate-900/85 px-3 py-2 shadow-xl shadow-black/40 ring-1 ring-white/15 backdrop-blur-xl">
              <Link
                to="/"
                aria-label="Back to all promises"
                className={`grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 ${focusRing}`}
              >
                <FiArrowLeft aria-hidden="true" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="mb-0 truncate text-sm font-semibold text-white">
                  {promise.title || "Untitled promise"}
                </p>
                <p className="mb-0 truncate text-[11px] text-slate-400">
                  {trackingLabel(promise.status)}
                  {headerChip ? ` · ${headerChip.label}` : ""}
                </p>
              </div>
              {canFulfill && (
                <button
                  type="button"
                  onClick={() => completeOccurrence(activeOccurrenceId)}
                  disabled={isCompleting}
                  className={`hidden min-h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 text-xs font-semibold text-white shadow-md shadow-emerald-500/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 lg:inline-flex ${focusRing}`}
                >
                  <FiCheckCircle aria-hidden="true" />
                  {isCompleting ? "Saving…" : "Mark as fulfilled"}
                </button>
              )}
              <button
                type="button"
                onClick={startEditing}
                aria-label="Edit promise"
                className={`grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 ${focusRing}`}
              >
                <FiEdit2 aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="pk-fade-up mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className={`${pillBtn} ${focusRing}`}>
            <FiArrowLeft aria-hidden="true" /> All my promises
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={sharePromise}
              className={`${pillBtn} ${focusRing}`}
            >
              <FiShare2 aria-hidden="true" /> Share
            </button>
            <button
              type="button"
              onClick={copyLink}
              className={`${pillBtn} ${focusRing}`}
            >
              <FiLink aria-hidden="true" /> Copy link
            </button>
          </div>
        </div>

        {/* Hero with gradient border */}
        <header
          ref={heroRef}
          className="pk-fade-up relative rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px"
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
              <div className="max-w-3xl">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
                    </span>
                    Promise details
                  </span>
                  <span className={`${badgeCls} bg-white/10 text-slate-200`}>
                    {categoryName}
                  </span>
                  <span
                    className={`${badgeCls} bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/20`}
                  >
                    {isContinuous && <FiRepeat aria-hidden="true" />}
                    {isContinuous ? "Continuous promise" : "One-time promise"}
                  </span>
                  <span
                    className={`${badgeCls} ${statusBadgeClasses[promise.status] || statusBadgeClasses.PENDING}`}
                  >
                    {trackingLabel(promise.status)}
                  </span>
                  <span
                    className={`${badgeCls} ${priorityBadgeClasses[promise.priority || "MEDIUM"] || priorityBadgeClasses.MEDIUM}`}
                  >
                    <FiFlag aria-hidden="true" />
                    {trackingLabel(promise.priority || "MEDIUM")} priority
                  </span>
                  {headerChip && (
                    <span className={`${badgeCls} ${headerChip.cls}`}>
                      <FiClock aria-hidden="true" />
                      {isContinuous && "Next: "}
                      {headerChip.label}
                    </span>
                  )}
                </div>
                <h1 className="pk-shimmer mb-0 break-words text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
                  {promise.title || "Untitled promise"}
                </h1>
                <p className="mb-0 mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                  {promise.description ||
                    "No additional details were added to this promise."}
                </p>

                {!isEditing && (
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {canFulfill && (
                      <button
                        type="button"
                        onClick={() => completeOccurrence(activeOccurrenceId)}
                        disabled={isCompleting}
                        className={`hidden min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:-translate-y-0.5 hover:shadow-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-60 lg:inline-flex ${focusRing}`}
                      >
                        <FiCheckCircle aria-hidden="true" />
                        {isCompleting ? "Saving…" : "Mark as fulfilled"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startEditing}
                      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-fuchsia-500/50 ${focusRing}`}
                    >
                      <FiEdit2 aria-hidden="true" /> Edit promise
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteOpen(true)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <FiTrash2 aria-hidden="true" /> Delete promise
                    </button>
                  </div>
                )}
                {!isEditing && (
                  <p className="mb-0 mt-5 hidden items-center gap-2 text-[11px] text-slate-500 lg:flex">
                    Shortcuts
                    <span className="flex items-center gap-1.5">
                      <kbd className={kbdCls}>E</kbd> edit
                    </span>
                    <span className="flex items-center gap-1.5">
                      <kbd className={kbdCls}>Esc</kbd> cancel editing
                    </span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-5 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 sm:p-5">
                <Gauge
                  value={gauge.value}
                  label={gauge.label}
                  colors={gauge.colors}
                  gaugeId={gauge.id}
                >
                  <strong className="block text-2xl font-bold leading-none tabular-nums text-white sm:text-3xl">
                    {gauge.big}
                  </strong>
                  <span className="mt-1 block text-[10px] font-medium uppercase tracking-widest text-slate-400">
                    {gauge.small}
                  </span>
                </Gauge>
                <div className="max-w-[10rem]">
                  <p className="mb-0 text-sm font-semibold text-white">
                    {gauge.title}
                  </p>
                  <p className="mb-0 mt-1 text-xs leading-5 text-slate-400">
                    {gauge.text}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {!isEditing && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stats.map(
              (
                { label, value, text, note, icon: Icon, gradient, glow },
                index,
              ) => (
                <article
                  key={label}
                  onMouseMove={trackPointer}
                  style={{ animationDelay: `${60 + index * 60}ms` }}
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
                    <strong
                      className={`block font-bold leading-none text-white ${value != null ? "text-3xl tabular-nums" : "truncate text-lg"}`}
                    >
                      {value != null ? <CountUp value={value} /> : text}
                    </strong>
                    <span className="mt-1.5 block truncate text-xs text-slate-400">
                      {label}
                      {note ? ` · ${note}` : ""}
                    </span>
                  </div>
                </article>
              ),
            )}
          </div>
        )}

        {!isEditing && deadline && (
          <CountdownBanner
            deadline={deadline}
            scopeLabel={isContinuous ? "the next deadline" : "the due date"}
            onAddToCalendar={addToCalendar}
          />
        )}

        {!isEditing ? (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
            <div className="space-y-6">
              {/* The commitment */}
              <section
                className={`${glass} pk-fade-up rounded-3xl p-5 sm:p-7`}
                style={{ animationDelay: "120ms" }}
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl text-white shadow-lg shadow-violet-500/40">
                    <FiHeart aria-hidden="true" />
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                      The commitment
                    </span>
                    <h2 className="mb-0 mt-0.5 text-lg font-bold text-white sm:text-xl">
                      What the promiser intends to do
                    </h2>
                  </div>
                </div>
                <p className="mb-0 mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {promise.description ||
                    "No additional details were added to this promise."}
                </p>

                <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <TrackingItem
                    icon={<FiRepeat aria-hidden="true" />}
                    label="Promise type"
                    value={isContinuous ? "Continuous" : "One-time"}
                  />
                  <TrackingItem
                    icon={<FiCalendar aria-hidden="true" />}
                    label={isContinuous ? "Date range" : "Due date"}
                    value={
                      isContinuous
                        ? `${formatPromiseDate(promise.startDate)} to ${formatPromiseDate(promise.endDate)}`
                        : formatPromiseDate(promise.dueDate)
                    }
                  />
                  {isContinuous && (
                    <>
                      <TrackingItem
                        icon={<FiRepeat aria-hidden="true" />}
                        label="Repeats"
                        value={trackingLabel(
                          promise.recurrenceFrequency || "WEEKLY",
                        )}
                      />
                      <TrackingItem
                        icon={<FiCheckCircle aria-hidden="true" />}
                        label="Fulfillment record"
                        value={`Kept ${promise.fulfilledCount ?? 0} · Missed ${promise.cancelledCount ?? 0}`}
                      />
                    </>
                  )}
                  {!isContinuous && (
                    <TrackingItem
                      icon={<FiCheckCircle aria-hidden="true" />}
                      label="Completed"
                      value={
                        promise.completedAt
                          ? formatPromiseDate(promise.completedAt)
                          : "Not completed"
                      }
                    />
                  )}
                  <TrackingItem
                    icon={<FiClock aria-hidden="true" />}
                    label="Deadline"
                    value={
                      occurrences[0]?.deadlineAt
                        ? `${formatPromiseDate(occurrences[0].deadlineAt)} ${formatTime(occurrences[0].deadlineAt)}`
                        : "No deadline assigned"
                    }
                  />
                  <TrackingItem
                    icon={<FiClock aria-hidden="true" />}
                    label="Grace period"
                    value={
                      promise.gracePeriodMinutes != null
                        ? `${promise.gracePeriodMinutes} minutes`
                        : "Not set"
                    }
                  />
                  <TrackingItem
                    icon={<FiGlobe aria-hidden="true" />}
                    label="Time zone"
                    value={promise.timeZone || "Africa/Lagos"}
                  />
                </div>

                {isContinuous && (
                  <p className="mb-0 mt-4 rounded-xl bg-white/5 px-3.5 py-3 text-xs leading-5 text-slate-400 ring-1 ring-white/10">
                    Missed occurrences stay independent from the overall
                    promise, so the recurring promise can continue with the next
                    scheduled date.
                  </p>
                )}

                {promise.notes && (
                  <div className="mt-5 rounded-2xl bg-amber-400/[0.07] p-4 ring-1 ring-amber-400/25">
                    <h3 className="mb-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      Notes
                    </h3>
                    <p className="mb-0 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                      {promise.notes}
                    </p>
                  </div>
                )}

                {promise.createdAt && (
                  <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-slate-500">
                    <FiCalendar aria-hidden="true" className="text-cyan-300" />
                    <span>
                      Added{" "}
                      {new Date(promise.createdAt).toLocaleDateString(
                        undefined,
                        { month: "long", day: "numeric", year: "numeric" },
                      )}
                    </span>
                  </div>
                )}
              </section>

              {/* One-time journey */}
              {!isContinuous && <Journey promise={promise} />}

              {/* Continuous tracker */}
              {isContinuous && (
                <section
                  className="pk-fade-up rounded-3xl bg-gradient-to-r from-emerald-400/50 via-cyan-400/40 to-violet-500/50 p-px"
                  aria-labelledby="continuous-progress-title"
                  style={{ animationDelay: "180ms" }}
                >
                  <div className="rounded-[23px] bg-slate-950/90 p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                          Your progress
                        </span>
                        <h3
                          id="continuous-progress-title"
                          className="mb-0 mt-1 text-lg font-bold text-white sm:text-xl"
                        >
                          Continuous promise tracker
                        </h3>
                      </div>
                      <span
                        className={`${badgeCls} bg-violet-400/15 text-violet-200 ring-1 ring-violet-400/20`}
                      >
                        <FiRepeat aria-hidden="true" />
                        {trackingLabel(promise.recurrenceFrequency || "WEEKLY")}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <ProgressMetric
                        label="Kept"
                        value={keptCount}
                        tone="success"
                      />
                      <ProgressMetric
                        label="Missed"
                        value={missedCount}
                        tone="missed"
                      />
                      <div className="col-span-2 rounded-xl bg-white/5 px-3.5 py-3 ring-1 ring-white/10 sm:col-span-1">
                        <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                          Current occurrence
                        </span>
                        <span className="mt-1 block text-sm font-semibold text-slate-200">
                          {isActive
                            ? `${trackingLabel(promise.status)} · due ${formatPromiseDate(promise.dueDate)}`
                            : trackingLabel(promise.status)}
                        </span>
                      </div>
                    </div>

                    {occurrences.length > 0 && (
                      <div className="mt-6">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-slate-300">
                            {trackerView === "strip"
                              ? "Consistency strip"
                              : "Calendar map"}
                          </span>
                          <div
                            role="group"
                            aria-label="Tracker view"
                            className="inline-flex rounded-full bg-white/5 p-1 ring-1 ring-white/10"
                          >
                            {[
                              { id: "strip", label: "Strip" },
                              { id: "calendar", label: "Calendar" },
                            ].map((view) => (
                              <button
                                key={view.id}
                                type="button"
                                aria-pressed={trackerView === view.id}
                                onClick={() => setTrackerView(view.id)}
                                className={`rounded-full px-3.5 py-1 text-[11px] font-semibold transition ${focusRing} ${
                                  trackerView === view.id
                                    ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-fuchsia-500/25"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                {view.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {trackerView === "strip" || !heatmap ? (
                          <ol
                            aria-label="Outcome of each occurrence"
                            className="m-0 flex list-none flex-wrap gap-1.5 p-0"
                          >
                            {occurrences.map((occurrence, index) => (
                              <li
                                key={
                                  occurrence.id ??
                                  `${occurrence.dueDate}-${index}`
                                }
                                title={`Occurrence ${index + 1}: ${occurrenceOutcome(occurrence.status)} · ${formatPromiseDate(occurrence.dueDate)}`}
                                aria-label={`Occurrence ${index + 1}: ${occurrenceOutcome(occurrence.status)}`}
                                className={`size-5 rounded-md transition hover:scale-125 ${stripColor(occurrence.status)}`}
                              />
                            ))}
                          </ol>
                        ) : (
                          <CalendarMap heatmap={heatmap} />
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2.5 rounded-sm bg-emerald-400" />
                            Kept
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2.5 rounded-sm bg-rose-400" />
                            Missed
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2.5 rounded-sm bg-cyan-300/40 ring-1 ring-cyan-300/70" />
                            Upcoming
                          </span>
                        </div>
                      </div>
                    )}

                    <p className="mb-0 mt-5 text-xs leading-5 text-slate-500">
                      Each due date is tracked separately. Fulfill the current
                      occurrence before its due date; overdue occurrences are
                      recorded as missed automatically.
                    </p>
                  </div>
                </section>
              )}

              {/* Occurrence history */}
              {(isContinuous || occurrences.length > 0) && (
                <section
                  className={`${glass} pk-fade-up rounded-3xl p-5 sm:p-7`}
                  aria-labelledby="occurrence-history-title"
                  style={{ animationDelay: "240ms" }}
                >
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                        Timeline
                      </span>
                      <h3
                        id="occurrence-history-title"
                        className="mb-0 mt-1 text-lg font-bold text-white sm:text-xl"
                      >
                        Occurrence history
                      </h3>
                      <p className="mb-0 mt-1 text-xs text-slate-500">
                        Listed in order of due date.
                      </p>
                    </div>
                    {isContinuous && (
                      <div className="flex gap-2 text-[11px] font-semibold">
                        <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-emerald-300">
                          Kept {promise.fulfilledCount ?? 0}
                        </span>
                        <span className="rounded-full bg-rose-400/15 px-2.5 py-1 text-rose-300">
                          Missed {promise.cancelledCount ?? 0}
                        </span>
                      </div>
                    )}
                  </div>

                  {occurrences.length > 0 && (
                    <div
                      role="group"
                      aria-label="Filter occurrences"
                      className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1"
                    >
                      {historyFilters.map((filter) => {
                        const isActiveFilter = filter.id === historyFilter;
                        return (
                          <button
                            key={filter.id}
                            type="button"
                            aria-pressed={isActiveFilter}
                            onClick={() => setHistoryFilter(filter.id)}
                            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${focusRing} ${
                              isActiveFilter
                                ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25"
                                : "bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
                            }`}
                          >
                            {filter.label}
                            <span
                              className={`rounded-full px-1.5 py-px text-[10px] ${isActiveFilter ? "bg-white/25 text-white" : "bg-white/10 text-slate-400"}`}
                            >
                              {historyCounts[filter.id]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {hiddenOccurrenceCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setHistoryExpanded(true)}
                      className={`mb-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-white/5 px-4 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 ${focusRing}`}
                    >
                      Show {hiddenOccurrenceCount} earlier{" "}
                      {hiddenOccurrenceCount === 1
                        ? "occurrence"
                        : "occurrences"}
                    </button>
                  )}

                  {shownOccurrences.length ? (
                    <ol className="relative m-0 list-none space-y-4 p-0 before:absolute before:bottom-3 before:left-[7px] before:top-3 before:w-px before:bg-white/10">
                      {shownOccurrences.map(({ occurrence, number }) => {
                        const canAct = ["PENDING", "IN_PROGRESS"].includes(
                          occurrence.status,
                        );
                        return (
                          <li
                            key={
                              occurrence.id ?? `${occurrence.dueDate}-${number}`
                            }
                            className="relative pl-8"
                          >
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-4 size-[15px] rounded-full ring-4 ring-slate-950 ${occurrenceDot(occurrence.status)}`}
                            />
                            <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.04] px-4 py-3.5 ring-1 ring-white/10 transition hover:bg-white/[0.07]">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <span className="text-sm font-semibold text-slate-100">
                                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                                    Occurrence {number}
                                  </span>
                                  Due {formatPromiseDate(occurrence.dueDate)}
                                </span>
                                <span className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`${badgeCls} ${statusBadgeClasses[occurrence.status] || statusBadgeClasses.PENDING}`}
                                    aria-label={`Outcome: ${occurrenceOutcome(occurrence.status)}`}
                                  >
                                    {occurrenceOutcome(occurrence.status)}
                                  </span>
                                  {occurrence.completedAt && (
                                    <span className="text-[11px] text-slate-500">
                                      Completed{" "}
                                      {formatPromiseDate(
                                        occurrence.completedAt,
                                      )}
                                    </span>
                                  )}
                                </span>
                              </div>

                              {(occurrence.deadlineAt ||
                                occurrence.graceDeadline) && (
                                <div className="grid gap-2 text-[11px] sm:grid-cols-2">
                                  {occurrence.deadlineAt && (
                                    <span className="rounded-lg bg-violet-400/10 px-2.5 py-1.5 text-violet-200 ring-1 ring-violet-400/20">
                                      Deadline:{" "}
                                      {formatPromiseDate(occurrence.deadlineAt)}{" "}
                                      {formatTime(occurrence.deadlineAt)}
                                    </span>
                                  )}
                                  {occurrence.graceDeadline && (
                                    <span className="rounded-lg bg-amber-400/10 px-2.5 py-1.5 text-amber-200 ring-1 ring-amber-400/20">
                                      Grace deadline:{" "}
                                      {formatPromiseDate(
                                        occurrence.graceDeadline,
                                      )}{" "}
                                      {formatTime(occurrence.graceDeadline)}
                                    </span>
                                  )}
                                </div>
                              )}

                              {(canAct || occurrence.status === "MISSED") && (
                                <div className="flex flex-wrap gap-2">
                                  {canAct && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        completeOccurrence(occurrence.id)
                                      }
                                      disabled={isCompleting}
                                      className="inline-flex min-h-9 items-center justify-center rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 text-[11px] font-semibold text-white shadow-md shadow-emerald-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      Mark as fulfilled
                                    </button>
                                  )}
                                  {canAct && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        markOccurrenceMissed(occurrence.id)
                                      }
                                      className="inline-flex min-h-9 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-500/10 px-3.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20"
                                    >
                                      Mark as missed
                                    </button>
                                  )}
                                  {occurrence.status === "MISSED" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openCorrection(occurrence, number)
                                      }
                                      className="inline-flex min-h-9 items-center justify-center rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3.5 text-[11px] font-semibold text-white shadow-md shadow-fuchsia-500/20 transition hover:-translate-y-0.5"
                                    >
                                      Correct missed occurrence
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <p className="mb-0 rounded-2xl border border-dashed border-white/20 px-4 py-6 text-center text-sm text-slate-500">
                      {occurrences.length
                        ? "No occurrences match this filter."
                        : "No occurrences have been recorded yet."}
                    </p>
                  )}

                  {historyExpanded &&
                    visibleOccurrences.length > HISTORY_LIMIT && (
                      <button
                        type="button"
                        onClick={() => setHistoryExpanded(false)}
                        className={`mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-white/5 px-4 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 ${focusRing}`}
                      >
                        Show fewer
                      </button>
                    )}
                </section>
              )}
            </div>

            <PromiserDetails promise={promise} />
          </div>
        ) : (
          <div className="pk-fade-up relative mt-6">
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-xl"
            />
            <section className="relative rounded-3xl bg-white p-5 pt-7 shadow-2xl shadow-violet-950/50 sm:p-7 sm:pt-9">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
              />
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">
                    Update the commitment
                  </span>
                  <h2 className="mb-0 mt-1 text-2xl font-bold text-slate-900">
                    Edit promise
                  </h2>
                  <p className="mb-0 mt-1 hidden text-xs text-slate-400 lg:block">
                    Press Esc to cancel without saving.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={requestCancelEdit}
                  aria-label="Cancel editing"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={saveChanges} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Promise title"
                    name="title"
                    value={form.title}
                    onChange={updateField}
                    required
                  />
                  <label className={labelCls} htmlFor="edit-category">
                    Category
                    <OptionPicker
                      id="edit-category"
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
                  </label>
                  <label className={labelCls} htmlFor="edit-promise-type">
                    Promise type
                    <OptionPicker
                      id="edit-promise-type"
                      value={form.promiseType}
                      onChange={(value) =>
                        setForm((current) => ({
                          ...current,
                          promiseType: value,
                        }))
                      }
                      options={promiseTypes}
                    />
                    <span className="mt-2 block font-normal leading-5 text-slate-500">
                      {form.promiseType === "CONTINUOUS"
                        ? "Repeats on a schedule and tracks each occurrence."
                        : "A single commitment with one due date."}
                    </span>
                  </label>
                  {form.promiseType === "CONTINUOUS" && (
                    <label
                      className={labelCls}
                      htmlFor="edit-recurrence-frequency"
                    >
                      Repeats
                      <OptionPicker
                        id="edit-recurrence-frequency"
                        value={form.recurrenceFrequency}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            recurrenceFrequency: value,
                          }))
                        }
                        options={recurrenceFrequencies}
                      />
                    </label>
                  )}
                </div>

                <label className={labelCls} htmlFor="edit-description">
                  Promise details
                  <textarea
                    id="edit-description"
                    name="description"
                    value={form.description}
                    onChange={updateField}
                    rows="4"
                    required
                    className={textareaCls}
                  />
                </label>

                <section className="space-y-4 rounded-2xl border border-violet-100 bg-violet-50/60 p-4 sm:p-5">
                  <div>
                    <h3 className="mb-0.5 text-sm font-semibold text-slate-900">
                      Track it
                    </h3>
                    <p className="mb-0 text-xs leading-5 text-slate-500">
                      Update progress, priority, target date, and notes.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {isActive ? (
                      <label className={labelCls} htmlFor="edit-status">
                        Status
                        <OptionPicker
                          id="edit-status"
                          value={form.status}
                          onChange={(value) =>
                            setForm((current) => ({
                              ...current,
                              status: value,
                            }))
                          }
                          options={promiseStatuses.filter((status) =>
                            ["PENDING", "IN_PROGRESS"].includes(status.id),
                          )}
                        />
                      </label>
                    ) : (
                      <div className={labelCls}>
                        Final status
                        <span
                          className={`mt-2 inline-flex min-h-11 w-full items-center rounded-xl px-3.5 text-sm ${statusBadgeClasses[promise.status] || statusBadgeClasses.PENDING}`}
                        >
                          {trackingLabel(promise.status)}
                        </span>
                      </div>
                    )}
                    <label className={labelCls} htmlFor="edit-priority">
                      Priority
                      <OptionPicker
                        id="edit-priority"
                        value={form.priority}
                        onChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            priority: value,
                          }))
                        }
                        options={promisePriorities}
                      />
                    </label>
                    <label
                      className={`${labelCls} sm:col-span-2`}
                      htmlFor="edit-due-date"
                    >
                      Due date
                      <input
                        id="edit-due-date"
                        name="dueDate"
                        type="date"
                        value={form.dueDate}
                        onChange={updateField}
                        required
                        className={inputCls}
                      />
                    </label>
                    <label
                      className={`${labelCls} sm:col-span-2`}
                      htmlFor="edit-notes"
                    >
                      Notes{" "}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                      <textarea
                        id="edit-notes"
                        name="notes"
                        value={form.notes}
                        onChange={updateField}
                        rows={3}
                        placeholder="Reminders or progress notes"
                        className={textareaCls}
                      />
                    </label>
                  </div>
                </section>

                <section className="space-y-4 rounded-2xl border border-fuchsia-100 bg-fuchsia-50/50 p-4 sm:p-5">
                  <div>
                    <h3 className="mb-0.5 text-sm font-semibold text-slate-900">
                      Who is making this promise?
                    </h3>
                    <p className="mb-0 text-xs leading-5 text-slate-500">
                      These details belong to the person making the promise.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      label="Full name"
                      name="fullName"
                      value={form.fullName}
                      onChange={updateField}
                      required
                    />
                    <label className={labelCls} htmlFor="edit-gender">
                      Gender{" "}
                      <span className="font-normal text-slate-400">
                        (optional)
                      </span>
                      <OptionPicker
                        id="edit-gender"
                        placeholder="Select"
                        value={form.gender}
                        onChange={(value) =>
                          setForm((current) => ({ ...current, gender: value }))
                        }
                        options={genders}
                      />
                    </label>
                    <TextField
                      label="Next of kin (optional)"
                      name="nextOfKin"
                      value={form.nextOfKin}
                      onChange={updateField}
                    />
                    <TextField
                      label="Address (optional)"
                      name="address"
                      value={form.address}
                      onChange={updateField}
                    />
                  </div>
                </section>

                {/* Action bar that stays in view while you edit */}
                <div className="sticky bottom-3 z-10 flex flex-col-reverse gap-3 rounded-2xl bg-white/90 p-2 shadow-lg shadow-slate-900/10 ring-1 ring-slate-200 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                  <span
                    className="hidden items-center gap-2 pl-3 text-xs font-medium text-slate-500 sm:inline-flex"
                    aria-live="polite"
                  >
                    <span
                      className={`size-2 rounded-full ${isDirty ? "bg-amber-400" : "bg-slate-300"}`}
                    />
                    {isDirty ? "Unsaved changes" : "No changes yet"}
                  </span>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={requestCancelEdit}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingChanges}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-6 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSavingChanges ? "Saving…" : "Save changes"}
                      <FiArrowUpRight aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>

      {/* Mobile quick actions */}
      {!isEditing && canFulfill && (
        <div className="fixed inset-x-4 bottom-4 z-30 flex gap-2 rounded-2xl bg-slate-900/90 p-2 shadow-2xl shadow-black/50 ring-1 ring-white/15 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => completeOccurrence(activeOccurrenceId)}
            disabled={isCompleting}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiCheckCircle aria-hidden="true" />
            {isCompleting ? "Saving…" : "Mark as fulfilled"}
          </button>
          <button
            type="button"
            onClick={startEditing}
            aria-label="Edit promise"
            className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10 text-lg text-white active:scale-95"
          >
            <FiEdit2 aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteOpen && (
        <ModalShell
          tone="rose"
          icon={<FiAlertTriangle aria-hidden="true" />}
          title="Delete this promise?"
          subtitle="This removes the promise and its full history. It cannot be undone."
          onClose={() => setDeleteOpen(false)}
        >
          <div className="mt-5 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
              You are about to delete
            </span>
            <span className="mt-1 block truncate text-sm font-semibold text-white">
              {promise.title || "Untitled promise"}
            </span>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={() => setDeleteOpen(false)}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15 ${focusRing}`}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <FiTrash2 aria-hidden="true" /> Yes, delete it
            </button>
          </div>
        </ModalShell>
      )}

      {/* Discard unsaved edits */}
      {discardOpen && (
        <ModalShell
          tone="amber"
          icon={<FiAlertTriangle aria-hidden="true" />}
          title="Discard your changes?"
          subtitle="You have unsaved edits to this promise. If you leave now, they will be lost."
          onClose={() => setDiscardOpen(false)}
        >
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={discardChanges}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15 ${focusRing}`}
            >
              Discard changes
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => setDiscardOpen(false)}
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 ${focusRing}`}
            >
              <FiEdit2 aria-hidden="true" /> Keep editing
            </button>
          </div>
        </ModalShell>
      )}

      {/* Correction reason */}
      {correction && (
        <ModalShell
          icon={<FiEdit2 aria-hidden="true" />}
          title="Correct this missed occurrence"
          subtitle={`Occurrence ${correction.number}${correction.dueDate ? ` · due ${formatPromiseDate(correction.dueDate)}` : ""}. Add a short reason so your record stays honest.`}
          onClose={closeCorrection}
        >
          <form onSubmit={submitCorrection} className="mt-5">
            <label
              htmlFor="correction-reason"
              className="block text-xs font-semibold text-slate-300"
            >
              Reason for the correction
              <textarea
                id="correction-reason"
                autoFocus
                rows={4}
                value={correctionReason}
                onChange={(event) => setCorrectionReason(event.target.value)}
                placeholder="e.g. I kept this promise but forgot to mark it in time"
                className="mt-2 w-full resize-y rounded-xl border-0 bg-white/5 px-3.5 py-3 text-sm font-normal leading-6 text-white outline-none ring-1 ring-white/10 transition placeholder:text-slate-500 focus:bg-white/[0.07] focus:ring-2 focus:ring-violet-400"
              />
            </label>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCorrection}
                className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/15 ${focusRing}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCorrecting}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
              >
                {isCorrecting ? "Saving…" : "Save correction"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </main>
  );
}

function TrackingItem({ label, value, icon }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/10 transition hover:bg-white/[0.07]">
      {icon && (
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-white/10 text-sm text-cyan-300">
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
          {label}
        </span>
        <span className="mt-1 block break-words text-sm font-semibold text-slate-100">
          {value}
        </span>
      </div>
    </div>
  );
}

function ProgressMetric({ label, value, tone }) {
  const toneClasses =
    tone === "success"
      ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25"
      : "bg-rose-400/10 text-rose-300 ring-rose-400/25";

  return (
    <div className={`rounded-xl px-3.5 py-3 ring-1 ${toneClasses}`}>
      <span className="block text-[10px] font-medium uppercase tracking-widest opacity-80">
        {label}
      </span>
      <span
        className="mt-1 block text-3xl font-bold leading-none tabular-nums"
        aria-label={`${label} ${value} occurrences`}
      >
        <CountUp value={value} />
      </span>
    </div>
  );
}

function TextField({ label, name, value, onChange, required = false }) {
  const id = `edit-${name}`;
  return (
    <label className={labelCls} htmlFor={id}>
      {label}
      <input
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={inputCls}
      />
    </label>
  );
}

function PromiserDetails({ promise }) {
  return (
    <aside
      className={`${glass} pk-fade-up rounded-3xl p-5 sm:p-7 lg:sticky lg:top-24`}
      style={{ animationDelay: "160ms" }}
    >
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-bold text-white shadow-lg shadow-fuchsia-500/30">
          {promise.fullName ? (
            initialsOf(promise.fullName)
          ) : (
            <FiUser aria-hidden="true" className="text-2xl" />
          )}
        </span>
        <div className="min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
            The person behind it
          </span>
          <h2 className="mb-0 mt-0.5 truncate text-lg font-bold text-white">
            {promise.fullName || "Promiser"}
          </h2>
        </div>
      </div>

      <dl className="mb-0 mt-5 divide-y divide-white/10">
        <DetailRow label="Full name" value={promise.fullName} />
        <DetailRow label="Gender" value={promise.gender} />
        <DetailRow label="Next of kin" value={promise.nextOfKin} />
        <DetailRow
          label="Time zone"
          value={promise.timeZone || "Africa/Lagos"}
        />
        <DetailRow
          label="Grace period"
          value={
            promise.gracePeriodMinutes != null
              ? `${promise.gracePeriodMinutes} minutes`
              : "Not set"
          }
        />
        <DetailRow
          label="Address"
          value={promise.address}
          icon={<FiMapPin aria-hidden="true" />}
        />
      </dl>
    </aside>
  );
}

function DetailRow({ label, value, icon }) {
  return (
    <div className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0">
      {icon && <span className="mt-0.5 text-sm text-cyan-300">{icon}</span>}
      <div className="min-w-0">
        <dt className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
          {label}
        </dt>
        <dd
          className={`mb-0 mt-1 break-words text-sm font-medium ${value ? "text-slate-100" : "text-slate-500"}`}
        >
          {value || "Not provided"}
        </dd>
      </div>
    </div>
  );
}

export default Promise;
