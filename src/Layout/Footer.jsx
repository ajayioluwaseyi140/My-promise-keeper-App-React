import { useContext } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowUp,
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiHeart,
} from "react-icons/fi";
import { storeContext } from "../context/storeContext";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";
const footerLink = `rounded-md text-sm font-medium text-slate-400 transition-colors hover:text-white ${focusRing}`;

// A short line that changes each day.
const dailyLines = [
  "Small steps, kept daily, become something remarkable.",
  "A promise kept to yourself is the quietest kind of strength.",
  "Begin again, right where you are.",
  "Your word is worth keeping, one day at a time.",
  "Progress is just a promise remembered.",
  "Show up today. Tomorrow will thank you.",
  "Keep it simple, keep it kind, keep your word.",
];

function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

function Footer() {
  const { isAuth, promises = [] } = useContext(storeContext);
  const year = new Date().getFullYear();
  const line = dailyLines[dayOfYear() % dailyLines.length];

  const activeCount = promises.filter((promise) =>
    ["PENDING", "IN_PROGRESS"].includes(promise.status),
  ).length;
  const keptCount = promises.filter(
    (promise) => promise.status === "FULFILLED",
  ).length;

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-slate-950 text-slate-400">
      {/* Soft glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 size-80 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -right-20 top-1/3 size-80 rounded-full bg-fuchsia-600/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/50 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-12 sm:px-6 lg:px-8">
        {/* Call to action */}
        <section
          aria-label="Make a promise"
          className="rounded-3xl bg-gradient-to-br from-violet-500/60 via-fuchsia-500/40 to-cyan-400/50 p-px"
        >
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-[23px] bg-slate-950/90 px-6 py-7 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-gradient-to-br from-violet-500/40 to-fuchsia-500/20 blur-3xl"
            />
            <div className="relative max-w-xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
                {isAuth ? "Keep the streak going" : "Start with one promise"}
              </span>
              <h2 className="mb-0 mt-2 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                {isAuth
                  ? "What will you promise next?"
                  : "What promise will you make, and who will make it?"}
              </h2>
            </div>
            <Link
              to={isAuth ? "/" : "/register"}
              className={`relative inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-slate-900 shadow-lg shadow-fuchsia-500/20 transition hover:-translate-y-0.5 hover:bg-violet-100 ${focusRing}`}
            >
              {isAuth ? "Make a promise" : "Create your space"}
              <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Links */}
        <div className="grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr] md:py-14">
          <div className="max-w-sm">
            <Link
              to="/"
              className={`group inline-flex items-center gap-2.5 rounded-xl text-white ${focusRing}`}
              aria-label="Promise Keeper home"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg text-white shadow-lg shadow-fuchsia-500/30 transition-transform group-hover:-rotate-6">
                <FiHeart aria-hidden="true" />
              </span>
              <span className="text-[19px] font-bold tracking-[-0.05em]">
                promise
                <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300 bg-clip-text font-normal text-transparent">
                  keeper
                </span>
              </span>
            </Link>
            <p className="mb-0 mt-4 max-w-sm text-sm leading-6 text-slate-400">
              A welcoming space for your promises, each connected to the person
              making the commitment.
            </p>
            <figure className="m-0 mt-5 flex gap-3 border-l-2 border-fuchsia-400/40 pl-4">
              <blockquote className="m-0 text-sm italic leading-6 text-slate-300">
                {line}
              </blockquote>
            </figure>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-3">
            <h2 className="mb-1 text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">
              Explore
            </h2>
            <Link to="/" className={footerLink}>
              Home
            </Link>
            <Link to="/about" className={footerLink}>
              About
            </Link>
            <Link to="/contact" className={footerLink}>
              Contact
            </Link>
          </nav>

          <nav aria-label="Account" className="flex flex-col gap-3">
            <h2 className="mb-1 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              {isAuth ? "Your space" : "Account"}
            </h2>
            {isAuth ? (
              <>
                <Link to="/profile" className={footerLink}>
                  Profile
                </Link>
                <div className="mt-1 grid max-w-[14rem] grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/10">
                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-slate-500">
                      <FiClock aria-hidden="true" className="text-cyan-300" />
                      Active
                    </span>
                    <strong className="mt-1 block text-xl font-bold leading-none text-white">
                      {activeCount}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] px-3 py-2.5 ring-1 ring-white/10">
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
              </>
            ) : (
              <>
                <Link to="/login" className={footerLink}>
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={`inline-flex w-fit items-center gap-1 rounded-md text-sm font-semibold text-violet-300 transition-colors hover:text-white ${focusRing}`}
                >
                  Get started <FiArrowUpRight aria-hidden="true" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Large faint wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative select-none overflow-hidden text-center"
      >
        <span className="block bg-gradient-to-b from-white/[0.09] to-transparent bg-clip-text text-[clamp(3rem,14vw,11rem)] font-extrabold leading-[0.85] tracking-tighter text-transparent">
          promisekeeper
        </span>
      </div>

      <div className="relative border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="m-0">© {year} Promise Keeper</p>
          <p className="m-0 inline-flex items-center gap-1.5">
            Made with{" "}
            <FiHeart aria-hidden="true" className="text-fuchsia-400" /> for
            people who keep their word
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className={`inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3.5 py-1.5 font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white ${focusRing}`}
          >
            Back to top <FiArrowUp aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer
