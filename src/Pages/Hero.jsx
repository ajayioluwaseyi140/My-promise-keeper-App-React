import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiHeart,
  FiLock,
  FiRepeat,
  FiTarget,
  FiUser,
  FiZap,
} from "react-icons/fi";

const features = [
  {
    icon: FiTarget,
    title: "Make the promise clear",
    description:
      "Write down what you intend to do, choose the category that fits and set a due date you can see counting down.",
    gradient: "from-violet-500 to-fuchsia-500",
    glow: "shadow-violet-500/40",
  },
  {
    icon: FiUser,
    title: "Name the promiser",
    description:
      "Connect each promise to the person making it, with their details and next of kin attached from the start.",
    gradient: "from-cyan-400 to-sky-500",
    glow: "shadow-cyan-500/40",
  },
  {
    icon: FiRepeat,
    title: "Keep it going",
    description:
      "Repeat promises daily, weekly or monthly and track every occurrence as kept or missed.",
    gradient: "from-emerald-400 to-teal-500",
    glow: "shadow-emerald-500/40",
  },
  {
    icon: FiClock,
    title: "Never lose track of time",
    description:
      "A live countdown, grace periods and calendar reminders keep every deadline in front of you.",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/40",
  },
  {
    icon: FiZap,
    title: "See your consistency",
    description:
      "Streaks, a fulfillment rate and a calendar map show how well you keep your word over time.",
    gradient: "from-fuchsia-500 to-pink-500",
    glow: "shadow-fuchsia-500/40",
  },
  {
    icon: FiLock,
    title: "Keep promises together",
    description:
      "Review, update and prioritize all your promises from one welcoming home.",
    gradient: "from-rose-500 to-orange-400",
    glow: "shadow-rose-500/40",
  },
];

const steps = [
  {
    number: "1",
    title: "Write the promise",
    text: "Say what you are committing to and why it matters.",
  },
  {
    number: "2",
    title: "Add the promiser",
    text: "Attach the person who is making it, so the two stay connected.",
  },
  {
    number: "3",
    title: "Keep it and watch it grow",
    text: "Mark each promise as kept and build a record you can be proud of.",
  },
];

const highlights = [
  { value: "Live", label: "countdown to every deadline" },
  { value: "Daily to monthly", label: "repeating promises" },
  { value: "Kept or missed", label: "tracked for every occurrence" },
  { value: "Always", label: "tied to a real person" },
];

const animationStyles = `
@keyframes hero-fade-up {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}
@keyframes hero-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes hero-bob {
  0%, 100% { transform: translateY(0) rotate(var(--rot, 0deg)); }
  50% { transform: translateY(-9px) rotate(var(--rot, 0deg)); }
}
@keyframes hero-shimmer {
  to { background-position: 200% center; }
}
.hero-fade-up { animation: hero-fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
.hero-float { animation: hero-float 9s ease-in-out infinite; }
.hero-bob { animation: hero-bob 6s ease-in-out infinite; }
.hero-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: hero-shimmer 6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .hero-fade-up, .hero-float, .hero-bob, .hero-shimmer { animation: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "linear-gradient(to bottom, black, transparent 80%)",
  WebkitMaskImage: "linear-gradient(to bottom, black, transparent 80%)",
};

const spotlightStyle = {
  background:
    "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(167,139,250,0.16), transparent 60%)",
};

const glass = "bg-white/[0.04] ring-1 ring-white/10 backdrop-blur-md";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";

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

function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="hero-float absolute -left-32 -top-32 size-[32rem] rounded-full bg-violet-600/30 blur-3xl" />
      <div
        className="hero-float absolute -right-24 top-40 size-[28rem] rounded-full bg-fuchsia-600/20 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="hero-float absolute bottom-0 left-1/3 size-[28rem] rounded-full bg-cyan-500/15 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}

// A small live demo of the countdown from the app, counting down to a
// made-up deadline a few days away.
function DemoCountdown() {
  const [target] = useState(
    () => Date.now() + (3 * 86400 + 4 * 3600 + 27 * 60 + 12) * 1000,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const totalSeconds = Math.max(0, Math.floor((target - now) / 1000));
  const units = [
    { label: "Days", value: Math.floor(totalSeconds / 86400) },
    { label: "Hrs", value: Math.floor((totalSeconds % 86400) / 3600) },
    { label: "Min", value: Math.floor((totalSeconds % 3600) / 60) },
    { label: "Sec", value: totalSeconds % 60 },
  ];

  return (
    <div className="grid grid-cols-4 gap-2" aria-hidden="true">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="rounded-xl bg-white/5 px-2 py-2 text-center ring-1 ring-white/10"
        >
          <strong className="block text-xl font-bold leading-none tabular-nums text-white">
            {String(unit.value).padStart(2, "0")}
          </strong>
          <span className="mt-1 block text-[9px] font-medium uppercase tracking-widest text-slate-400">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function DemoRing({ value }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="relative grid size-24 shrink-0 place-items-center">
      <span
        aria-hidden="true"
        className="absolute inset-2 rounded-full bg-fuchsia-500/25 blur-xl"
      />
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90">
        <defs>
          <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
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
          stroke="url(#hero-ring)"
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

function Hero() {
  const weekDemo = [
    { day: "Mon", n: 12, count: 0 },
    { day: "Tue", n: 13, count: 1, today: true },
    { day: "Wed", n: 14, count: 0 },
    { day: "Thu", n: 15, count: 2 },
    { day: "Fri", n: 16, count: 0 },
    { day: "Sat", n: 17, count: 1 },
    { day: "Sun", n: 18, count: 0 },
  ];

  return (
    <main className="relative overflow-x-clip bg-slate-950 text-slate-200">
      <style>{animationStyles}</style>
      <Backdrop />

      {/* Hero */}
      <section className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-10 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] opacity-60"
          style={dotGridStyle}
        />

        <div className="relative z-10">
          <span
            className="hero-fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
            </span>
            Every promise has a promiser
          </span>
          <h1
            className="hero-fade-up mb-0 mt-6 max-w-2xl text-[clamp(2.75rem,7vw,5rem)] font-extrabold leading-[1.02] tracking-tight text-white"
            style={{ animationDelay: "80ms" }}
          >
            Make a promise.
            <br />
            Make it <span className="hero-shimmer">yours.</span>
          </h1>
          <p
            className="hero-fade-up mb-0 mt-5 max-w-lg text-sm leading-7 text-slate-400 sm:text-base sm:leading-8"
            style={{ animationDelay: "160ms" }}
          >
            Write down what you are committing to, choose a category and add
            the details of the person making the promise. Then watch every
            deadline count down and see how well you keep your word.
          </p>

          <div
            className="hero-fade-up mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              to="/register"
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 px-6 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 ${focusRing}`}
            >
              Create your first promise <FiArrowUpRight aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-white/5 px-5 text-sm font-semibold text-slate-200 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white ${focusRing}`}
            >
              I already have an account
            </Link>
          </div>

          <div
            className="hero-fade-up mt-9 flex flex-wrap items-center gap-4 text-xs text-slate-400"
            style={{ animationDelay: "320ms" }}
          >
            <div className="flex -space-x-2" aria-hidden="true">
              <span className="grid size-8 place-items-center rounded-full border-2 border-slate-950 bg-gradient-to-br from-amber-400 to-orange-500 text-[10px] font-bold text-white">
                A
              </span>
              <span className="grid size-8 place-items-center rounded-full border-2 border-slate-950 bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white">
                M
              </span>
              <span className="grid size-8 place-items-center rounded-full border-2 border-slate-950 bg-gradient-to-br from-cyan-400 to-sky-500 text-[10px] font-bold text-white">
                J
              </span>
            </div>
            <span>Clear promises, connected to the person making them.</span>
          </div>
        </div>

        {/* Product preview */}
        <div
          className="hero-fade-up relative mx-auto w-full max-w-[520px] py-6"
          style={{ animationDelay: "200ms" }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-6 inset-y-2 rounded-[2.5rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-2xl"
          />

          <article
            aria-label="Example promise card"
            className="relative rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px"
          >
            <div className="relative overflow-hidden rounded-[23px] bg-slate-950/90 p-5 backdrop-blur-xl sm:p-6">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-amber-400 to-yellow-300"
              />
              <div className="flex flex-wrap items-center gap-2 pl-2">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                  Health &amp; Fitness
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-400/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200 ring-1 ring-violet-400/20">
                  <FiRepeat aria-hidden="true" /> Continuous
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 ring-1 ring-cyan-400/30">
                  <FiClock aria-hidden="true" /> Due tomorrow
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4 pl-2">
                <div className="min-w-0 flex-1">
                  <h2 className="mb-0 text-lg font-bold text-white sm:text-xl">
                    A promise by Alex
                  </h2>
                  <p className="mb-0 mt-1 text-xs text-slate-400">
                    Take a 10-minute walk every day.
                  </p>
                </div>
                <DemoRing value={86} />
              </div>

              <div className="mt-5 pl-2">
                <DemoCountdown />
              </div>

              <div className="mt-5 grid grid-cols-7 gap-1.5 pl-2" aria-hidden="true">
                {weekDemo.map((item) => (
                  <div
                    key={item.day}
                    className={`flex flex-col items-center gap-1 rounded-xl py-2 text-center ring-1 ${
                      item.today
                        ? "bg-gradient-to-b from-violet-500/30 to-fuchsia-500/10 ring-violet-400/50"
                        : "bg-white/[0.03] ring-white/10"
                    }`}
                  >
                    <span className="text-[9px] font-medium uppercase tracking-wide text-slate-400">
                      {item.day}
                    </span>
                    <span className="text-sm font-bold leading-none text-white">
                      {item.n}
                    </span>
                    <span
                      className={`grid size-4 place-items-center rounded-full text-[9px] font-bold ${
                        item.count
                          ? "bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950"
                          : "bg-white/5"
                      }`}
                    >
                      {item.count || ""}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 pl-2">
                <span className="inline-flex min-w-0 items-center gap-2 text-xs text-slate-400">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white">
                    AR
                  </span>
                  <span className="truncate">Promised by Alex Rivera</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1.5 text-[11px] font-semibold text-white shadow-md shadow-emerald-500/30">
                  <FiCheckCircle aria-hidden="true" /> Mark as fulfilled
                </span>
              </div>
            </div>
          </article>

          <div
            className="hero-bob absolute -right-1 top-0 z-20 flex items-center gap-2.5 rounded-2xl bg-slate-900/90 p-3 shadow-xl shadow-black/40 ring-1 ring-white/15 backdrop-blur-xl sm:-right-4"
            style={{ "--rot": "3deg" }}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/40">
              <FiCheck aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-xs text-white">Promise kept!</strong>
              <small className="mt-0.5 block text-[10px] text-slate-400">
                A 12-day streak
              </small>
            </span>
          </div>

          <div
            className="hero-bob absolute -left-1 bottom-2 z-20 flex items-center gap-2.5 rounded-2xl bg-slate-900/90 p-3 shadow-xl shadow-black/40 ring-1 ring-white/15 backdrop-blur-xl sm:-left-5"
            style={{ "--rot": "-3deg", animationDelay: "-2s" }}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/40">
              <FiCalendar aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-xs text-white">Reminder added</strong>
              <small className="mt-0.5 block text-[10px] text-slate-400">
                Saved to your calendar
              </small>
            </span>
          </div>
        </div>
      </section>

      {/* Highlights band */}
      <section
        aria-label="Highlights"
        className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10"
      >
        <ul
          className={`${glass} m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-3xl p-0 lg:grid-cols-4`}
        >
          {highlights.map((item) => (
            <li
              key={item.label}
              className="bg-slate-950/40 px-5 py-6 text-center sm:px-6"
            >
              <strong className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-lg font-extrabold leading-tight text-transparent sm:text-2xl">
                {item.value}
              </strong>
              <span className="mt-1.5 block text-xs leading-5 text-slate-400">
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Features */}
      <section
        className="relative px-5 py-16 sm:px-8 sm:py-24 lg:px-10"
        aria-labelledby="why-promise-keeper"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
              A softer kind of productivity
            </span>
            <h2
              id="why-promise-keeper"
              className="mb-0 mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Progress that feels like{" "}
              <span className="hero-shimmer">you.</span>
            </h2>
            <p className="mb-0 mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              Everything you need to make a promise, keep it and see how far
              you have come, without the clutter.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(
              ({ icon: Icon, title, description, gradient, glow }) => (
                <article
                  key={title}
                  onMouseMove={trackPointer}
                  className={`${glass} group relative overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07] sm:p-7`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={spotlightStyle}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                  <Icon
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 -right-5 size-28 text-white/[0.04] transition duration-300 group-hover:text-white/[0.09]"
                  />
                  <span
                    className={`relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-xl text-white shadow-lg ${gradient} ${glow}`}
                  >
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="relative mb-2 mt-5 text-base font-bold text-white">
                    {title}
                  </h3>
                  <p className="relative mb-0 text-sm leading-6 text-slate-400">
                    {description}
                  </p>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        className="relative px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10"
        aria-labelledby="how-it-works"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              How it works
            </span>
            <h2
              id="how-it-works"
              className="mb-0 mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Three steps to a kept promise
            </h2>
          </div>

          <ol className="m-0 mt-12 grid list-none gap-4 p-0 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.number}
                className={`${glass} relative rounded-3xl p-6 sm:p-7`}
              >
                <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-base font-bold text-white shadow-lg shadow-violet-500/40">
                  {step.number}
                </span>
                <h3 className="mb-2 mt-5 text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mb-0 text-sm leading-6 text-slate-400">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Final call to action */}
      <section className="relative px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10">
        <div className="mx-auto max-w-6xl rounded-[2rem] bg-gradient-to-br from-violet-500/60 via-fuchsia-500/40 to-cyan-400/50 p-px">
          <div className="relative overflow-hidden rounded-[31px] bg-slate-950/90 px-6 py-10 backdrop-blur-xl sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-gradient-to-br from-violet-500/40 to-fuchsia-500/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-10 size-64 rounded-full bg-cyan-500/20 blur-3xl"
            />
            <FiHeart
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 right-6 size-40 rotate-12 text-white/[0.04] sm:size-56"
            />
            <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                  Start with the person behind the promise
                </span>
                <h2 className="mb-0 mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                  What promise will you make,{" "}
                  <span className="hero-shimmer">and who will make it?</span>
                </h2>
              </div>
              <Link
                to="/register"
                className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-900 shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-0.5 hover:bg-violet-100 ${focusRing}`}
              >
                Add your first promise <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Hero;
