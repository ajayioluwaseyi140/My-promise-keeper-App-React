import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  FiHeart,
  FiMenu,
  FiX,
  FiLogIn,
  FiLogOut,
  FiGrid,
  FiUser,
  FiUserPlus,
  FiInfo,
  FiMail,
  FiChevronDown,
} from "react-icons/fi";
import { storeContext } from "../context/storeContext";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";

const animationStyles = `
@keyframes nav-pop {
  from { opacity: 0; transform: translateY(-8px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
@keyframes nav-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
.nav-pop { animation: nav-pop 0.2s ease-out both; }
.nav-fade { animation: nav-fade 0.2s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .nav-pop, .nav-fade { animation: none; }
}
`;

function daysUntilDue(dueDate) {
  if (!dueDate) return null;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / 86400000);
}

function Avatar({ src, className = "size-12" }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 p-[2px] shadow-lg shadow-fuchsia-500/25 ${className}`}
    >
      <span className="grid size-full place-items-center overflow-hidden rounded-full bg-slate-900 text-lg text-violet-200">
        {src ? (
          <img src={src} alt="" className="size-full object-cover" />
        ) : (
          <FiUser aria-hidden="true" />
        )}
      </span>
    </span>
  );
}

function NavItem({ to, end, icon: Icon, label, badge, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `group relative flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${focusRing} ${
          isActive ? "text-white" : "text-slate-400 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={`absolute inset-0 rounded-xl transition ${
              isActive
                ? "bg-white/10 ring-1 ring-white/15"
                : "bg-white/0 group-hover:bg-white/5"
            }`}
          />
          <Icon aria-hidden="true" className="relative text-base" />
          <span className="relative">{label}</span>
          {badge && badge.count > 0 && (
            <span
              className={`relative ml-0.5 grid min-w-5 place-items-center rounded-full px-1.5 py-px text-[10px] font-bold leading-4 ${
                badge.urgent
                  ? "bg-rose-500 text-white shadow-md shadow-rose-500/40"
                  : "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30"
              }`}
            >
              {badge.count}
              <span className="sr-only"> {badge.text}</span>
            </span>
          )}
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-x-4 -bottom-1 hidden h-0.5 rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 md:block"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

export default function NavBar() {
  const {
    isAuth,
    apiUrl,
    token,
    userEmail,
    promises = [],
  } = useContext(storeContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const accountMenuRef = useRef(null);
  const closeMenu = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  // Promises that are due today or already overdue.
  const activePromises = promises.filter((promise) =>
    ["PENDING", "IN_PROGRESS"].includes(promise.status),
  );
  const dueDays = activePromises
    .map((promise) => daysUntilDue(promise.dueDate))
    .filter((days) => days !== null);
  const overdueCount = dueDays.filter((days) => days < 0).length;
  const attentionCount = dueDays.filter((days) => days <= 0).length;
  const keptCount = promises.filter(
    (promise) => promise.status === "FULFILLED",
  ).length;
  const promiseBadge = {
    count: attentionCount,
    urgent: overdueCount > 0,
    text:
      overdueCount > 0
        ? "promises are overdue or due today"
        : "promises are due today",
  };

  useEffect(() => {
    if (!isAuth || !apiUrl || !token) {
      // Clear any previous account's profile image when authentication ends.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfileImage("");
      return undefined;
    }

    let isMounted = true;
    fetch(`${apiUrl}/profile/single`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (isMounted) setProfileImage(data?.profile?.profileImage || "");
      })
      .catch(() => {
        if (isMounted) setProfileImage("");
      });

    return () => {
      isMounted = false;
    };
  }, [apiUrl, isAuth, token]);

  useEffect(() => {
    if (!accountOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!accountMenuRef.current?.contains(event.target))
        setAccountOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setAccountOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountOpen]);

  // The mobile menu closes with Escape and locks page scrolling while open.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  // Shrinks the bar a little and fills the progress line while you scroll.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollTop = window.scrollY;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 8);
      setProgress(max > 0 ? Math.min(100, (scrollTop / max) * 100) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function skipToContent(event) {
    event.preventDefault();
    const main = document.querySelector("main");
    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus();
    }
  }

  return (
    <>
      {menuOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className="nav-fade fixed inset-0 z-40 cursor-default bg-slate-950/70 backdrop-blur-sm md:hidden"
        />
      )}

      <header
        className={`sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "bg-slate-950/90 shadow-xl shadow-black/30"
            : "bg-slate-950/60"
        }`}
      >
        <style>{animationStyles}</style>
        <a
          href="#main"
          onClick={skipToContent}
          className="sr-only rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[60]"
        >
          Skip to content
        </a>

        {/* Scroll progress */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/5"
        >
          <span
            className="block h-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400"
            style={{ width: `${progress}%` }}
          />
        </span>

        <nav
          aria-label="Main navigation"
          className={`mx-auto flex w-full max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
            scrolled ? "min-h-[60px]" : "min-h-[72px]"
          }`}
        >
          <Link
            to="/"
            onClick={closeMenu}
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

          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => {
              setMenuOpen((open) => !open);
              setAccountOpen(false);
            }}
            className={`relative grid size-10 place-items-center rounded-xl bg-white/5 text-xl text-white ring-1 ring-white/15 transition hover:bg-white/10 md:hidden ${focusRing}`}
          >
            {menuOpen ? (
              <FiX aria-hidden="true" />
            ) : (
              <FiMenu aria-hidden="true" />
            )}
            {!menuOpen && isAuth && attentionCount > 0 && (
              <span
                aria-hidden="true"
                className={`absolute -right-1 -top-1 size-3 rounded-full border-2 border-slate-950 ${overdueCount > 0 ? "bg-rose-500" : "bg-amber-400"}`}
              />
            )}
          </button>

          <div
            id="primary-navigation"
            className={`${
              menuOpen ? "nav-pop flex" : "hidden"
            } absolute left-0 right-0 top-full max-h-[calc(100vh-72px)] flex-col gap-1 overflow-y-auto border-b border-white/10 bg-slate-950/95 px-4 pb-5 pt-3 shadow-2xl shadow-black/50 backdrop-blur-xl md:static md:flex md:max-h-none md:flex-row md:items-center md:gap-1.5 md:overflow-visible md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none`}
          >
            <NavItem
              to="/"
              end
              icon={FiGrid}
              label="My promises"
              badge={isAuth ? promiseBadge : null}
              onClick={closeMenu}
            />
            <NavItem
              to="/about"
              icon={FiInfo}
              label="About"
              onClick={closeMenu}
            />
            <NavItem
              to="/contact"
              icon={FiMail}
              label="Contact"
              onClick={closeMenu}
            />

            {isAuth ? (
              <>
                {/* Phone: the account sits inside the menu */}
                <div className="mt-2 border-t border-white/10 pt-3 md:hidden">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                    <Avatar src={profileImage} className="size-11" />
                    <div className="min-w-0">
                      <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                        Signed in as
                      </span>
                      <span className="block truncate text-sm font-semibold text-white">
                        {userEmail || "Your account"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-col gap-1">
                    <NavItem
                      to="/profile"
                      icon={FiUser}
                      label="Profile"
                      onClick={closeMenu}
                    />
                    <Link
                      to="/signout"
                      onClick={closeMenu}
                      className="flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <FiLogOut aria-hidden="true" className="text-base" />
                      Sign out
                    </Link>
                  </div>
                </div>

                {/* Desktop: the account is a dropdown */}
                <div
                  ref={accountMenuRef}
                  className="relative hidden md:ml-2 md:block"
                >
                  <button
                    type="button"
                    onClick={() => setAccountOpen((open) => !open)}
                    aria-expanded={accountOpen}
                    aria-controls="account-menu"
                    aria-label={
                      accountOpen ? "Close profile menu" : "Open profile menu"
                    }
                    title="Profile menu"
                    className={`relative rounded-full transition ${focusRing} ${accountOpen ? "ring-2 ring-fuchsia-300/60" : ""}`}
                  >
                    <Avatar src={profileImage} />
                    <span
                      className={`absolute -bottom-0.5 -right-1 grid size-5 place-items-center rounded-full border-2 border-slate-950 bg-fuchsia-500 text-[10px] text-white shadow-sm transition-transform ${accountOpen ? "rotate-180" : ""}`}
                    >
                      <FiChevronDown aria-hidden="true" />
                    </span>
                  </button>

                  <div
                    id="account-menu"
                    className={`${accountOpen ? "nav-pop flex" : "hidden"} absolute right-0 top-full z-50 mt-3 w-72 flex-col gap-1 rounded-2xl bg-slate-900/95 p-2.5 shadow-2xl shadow-black/60 ring-1 ring-white/15 backdrop-blur-xl`}
                  >
                    <div className="mb-1 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                      <div className="flex items-center gap-3">
                        <Avatar src={profileImage} className="size-10" />
                        <div className="min-w-0">
                          <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-500">
                            Signed in as
                          </span>
                          <span className="block truncate text-sm font-semibold text-white">
                            {userEmail || "Your account"}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                        <div className="rounded-lg bg-white/5 px-2 py-2 ring-1 ring-white/10">
                          <strong className="block text-lg font-bold leading-none text-white">
                            {activePromises.length}
                          </strong>
                          <span className="mt-1 block text-[10px] uppercase tracking-widest text-slate-500">
                            Active
                          </span>
                        </div>
                        <div className="rounded-lg bg-white/5 px-2 py-2 ring-1 ring-white/10">
                          <strong className="block text-lg font-bold leading-none text-emerald-300">
                            {keptCount}
                          </strong>
                          <span className="mt-1 block text-[10px] uppercase tracking-widest text-slate-500">
                            Kept
                          </span>
                        </div>
                      </div>
                    </div>
                    <NavItem
                      to="/"
                      end
                      icon={FiGrid}
                      label="My promises"
                      badge={promiseBadge}
                      onClick={closeMenu}
                    />
                    <NavItem
                      to="/profile"
                      icon={FiUser}
                      label="Profile"
                      onClick={closeMenu}
                    />
                    <div className="my-1 border-t border-white/10" />
                    <Link
                      to="/signout"
                      onClick={closeMenu}
                      className="flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <FiLogOut aria-hidden="true" className="text-base" />
                      Sign out
                    </Link>
                  </div>
                </div>
              </>
            ) : (
              <>
                <NavItem
                  to="/login"
                  icon={FiLogIn}
                  label="Sign in"
                  onClick={closeMenu}
                />
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 md:ml-2 ${focusRing}`}
                >
                  <FiUserPlus aria-hidden="true" />
                  Get started
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
    </>
  );
}