import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiHeart,
  FiLayers,
  FiRepeat,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

const features = [
  {
    icon: FiLayers,
    title: "Keep promises together",
    description: "Create a clear list of commitments and connect each one to the person making it.",
    gradient: "from-violet-500 to-fuchsia-500",
    glow: "shadow-violet-500/40",
  },
  {
    icon: FiTrendingUp,
    title: "See your progress",
    description: "Set a status, priority, and due date so you can focus on the next useful step.",
    gradient: "from-cyan-400 to-sky-500",
    glow: "shadow-cyan-500/40",
  },
  {
    icon: FiHeart,
    title: "Remember what matters",
    description: "Mark important promises as favorites and keep them near the top of your list.",
    gradient: "from-rose-500 to-orange-400",
    glow: "shadow-rose-500/40",
  },
  {
    icon: FiClock,
    title: "Watch every deadline",
    description: "A live countdown and calendar reminders keep the next due date in front of you.",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/40",
  },
  {
    icon: FiRepeat,
    title: "Promises that repeat",
    description: "Track daily, weekly or monthly promises and record each occurrence as kept or missed.",
    gradient: "from-emerald-400 to-teal-500",
    glow: "shadow-emerald-500/40",
  },
  {
    icon: FiZap,
    title: "Build your streak",
    description: "See your consistency grow with streaks and a fulfillment rate for every recurring promise.",
    gradient: "from-fuchsia-500 to-pink-500",
    glow: "shadow-fuchsia-500/40",
  },
];

const journey = [
  { label: "Pending", text: "The promise is made and waiting.", tone: "from-cyan-400 to-sky-500" },
  { label: "In progress", text: "You are working on keeping it.", tone: "from-amber-400 to-orange-500" },
  { label: "Fulfilled", text: "The promise is kept.", tone: "from-emerald-400 to-teal-500" },
];

const animationStyles = `
@keyframes pg-fade-up {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@keyframes pg-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -18px, 0); }
}
@keyframes pg-shimmer {
  to { background-position: 200% center; }
}
.pg-fade-up { animation: pg-fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pg-float { animation: pg-float 9s ease-in-out infinite; }
.pg-shimmer {
  background-image: linear-gradient(90deg, #c4b5fd, #f0abfc, #67e8f9, #c4b5fd);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: pg-shimmer 6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .pg-fade-up, .pg-float, .pg-shimmer { animation: none; }
}
`;

const dotGridStyle = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
  maskImage: "linear-gradient(to bottom left, black, transparent 70%)",
  WebkitMaskImage: "linear-gradient(to bottom left, black, transparent 70%)",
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
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="pg-float absolute -left-32 -top-32 size-[30rem] rounded-full bg-violet-600/30 blur-3xl" />
      <div className="pg-float absolute -right-24 top-40 size-[26rem] rounded-full bg-fuchsia-600/20 blur-3xl" style={{ animationDelay: "-3s" }} />
      <div className="pg-float absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-cyan-500/15 blur-3xl" style={{ animationDelay: "-6s" }} />
    </div>
  );
}

function About() {
  return (
    <main className="relative min-h-[65vh] overflow-x-clip bg-slate-950 px-4 py-6 text-slate-200 sm:px-6 sm:py-10 lg:px-8">
      <style>{animationStyles}</style>
      <Backdrop />

      <div className="relative mx-auto max-w-6xl">
        {/* Hero */}
        <header className="pg-fade-up relative mb-8 rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px">
          <div className="relative overflow-hidden rounded-[23px] bg-slate-950/85 px-6 py-10 backdrop-blur-xl sm:px-10 sm:py-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={dotGridStyle} />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-72 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl" />
            <FiHeart aria-hidden="true" className="pointer-events-none absolute -bottom-12 -right-5 size-52 rotate-12 text-white/[0.04] sm:size-64" />
            <div className="relative max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
                </span>
                About Promise Keeper
              </span>
              <h1 className="mb-0 mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                A little more care for the things we <span className="pg-shimmer">promise.</span>
              </h1>
              <p className="mb-0 mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                Promise Keeper gives you one calm place to record commitments, remember who is responsible, and keep moving toward what matters.
              </p>
              <Link
                to="/register"
                className={`mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 px-6 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 ${focusRing}`}
              >
                Get started <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        {/* Purpose */}
        <section
          className={`${glass} pg-fade-up grid gap-8 rounded-3xl p-6 sm:p-9 md:grid-cols-[0.8fr_1.2fr] md:gap-12`}
          style={{ animationDelay: "100ms" }}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">Our purpose</span>
            <h2 className="mb-0 mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white">
              Make intentions <span className="pg-shimmer">easier to keep.</span>
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-7 text-slate-400">
            <p className="mb-0">
              A promise can be a personal goal, a family commitment, or something shared with a community. It is easier to follow through when the details are clear and progress is easy to revisit.
            </p>
            <p className="mb-0">
              Promise Keeper helps you capture the commitment, add context about its promiser, and track its status from pending through completion. Keep the pace realistic, update plans when needed, and give important promises the attention they deserve.
            </p>
          </div>
        </section>

        {/* Journey */}
        <section className="pt-10 sm:pt-12" aria-labelledby="about-journey-title">
          <div className="mb-6 max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">From promise to kept</span>
            <h2 id="about-journey-title" className="mb-0 mt-2 text-3xl font-extrabold tracking-tight text-white">The journey of a promise</h2>
          </div>
          <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {journey.map((step, index) => (
              <li key={step.label} className={`${glass} relative rounded-3xl p-5 sm:p-6`}>
                <span className={`grid size-10 place-items-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-lg ${step.tone}`}>
                  {index === journey.length - 1 ? <FiCheck aria-hidden="true" /> : index + 1}
                </span>
                <h3 className="mb-1 mt-4 text-lg font-bold text-white">{step.label}</h3>
                <p className="mb-0 text-sm leading-6 text-slate-400">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section className="py-10 sm:py-14" aria-labelledby="about-features-title">
          <div className="mb-6 max-w-xl">
            <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">A thoughtful toolkit</span>
            <h2 id="about-features-title" className="mb-0 mt-2 text-3xl font-extrabold tracking-tight text-white">Made for steady progress</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description, gradient, glow }) => (
              <article
                key={title}
                onMouseMove={trackPointer}
                className={`${glass} group relative overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.07] sm:p-6`}
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={spotlightStyle} />
                <span aria-hidden="true" className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                <Icon aria-hidden="true" className="pointer-events-none absolute -bottom-5 -right-5 size-28 text-white/[0.04] transition duration-300 group-hover:text-white/[0.09]" />
                <span className={`relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-xl text-white shadow-lg ${gradient} ${glow}`}>
                  <Icon aria-hidden="true" />
                </span>
                <h3 className="relative mb-0 mt-4 text-lg font-bold text-white">{title}</h3>
                <p className="relative mb-0 mt-2 text-sm leading-6 text-slate-400">{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="rounded-3xl bg-gradient-to-br from-violet-500/60 via-fuchsia-500/40 to-cyan-400/50 p-px">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[23px] bg-slate-950/90 px-6 py-8 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-9">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-gradient-to-br from-violet-500/40 to-fuchsia-500/20 blur-3xl" />
            <div className="relative flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-xl text-white shadow-lg shadow-emerald-500/30">
                <FiCheckCircle aria-hidden="true" />
              </span>
              <div>
                <h2 className="mb-1 text-2xl font-extrabold tracking-tight text-white">Start with one promise.</h2>
                <p className="mb-0 text-sm leading-6 text-slate-400">You can add details and adjust the plan as you go.</p>
              </div>
            </div>
            <Link
              to="/register"
              className={`relative inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-900 shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-0.5 hover:bg-violet-100 ${focusRing}`}
            >
              Create your space <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default About;
