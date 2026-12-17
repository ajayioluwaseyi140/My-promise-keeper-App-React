import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiAlertTriangle,
  FiArrowUpRight,
  FiBookOpen,
  FiChevronDown,
  FiCopy,
  FiHeart,
  FiHelpCircle,
  FiLock,
  FiLogIn,
  FiMail,
  FiMessageSquare,
  FiSearch,
  FiSend,
  FiUser,
  FiX,
} from "react-icons/fi";

const contactEmail = import.meta.env.VITE_CONTACT_EMAIL;

const helpTopics = [
  {
    icon: FiBookOpen,
    title: "A promise or its progress",
    description: "Open a promise to review its details, update its status, or change its due date and notes.",
    to: "/",
    linkText: "Go to my promises",
    gradient: "from-violet-500 to-fuchsia-500",
    glow: "shadow-violet-500/40",
  },
  {
    icon: FiUser,
    title: "Your account profile",
    description: "Update your profile name, phone number, bio, or photo from your profile page.",
    to: "/profile",
    linkText: "Open profile",
    gradient: "from-cyan-400 to-sky-500",
    glow: "shadow-cyan-500/40",
  },
  {
    icon: FiLogIn,
    title: "Signing in",
    description: "Pick up where you left off, or create an account if you are new to Promise Keeper.",
    to: "/login",
    linkText: "Go to sign in",
    gradient: "from-amber-400 to-orange-500",
    glow: "shadow-amber-500/40",
  },
];

const faqs = [
  {
    question: "How do I mark a promise as kept?",
    answer:
      "Open the promise from your list and choose “Mark as fulfilled”. For a continuous promise, you mark each occurrence as kept or missed on its own.",
  },
  {
    question: "What is a continuous promise?",
    answer:
      "A continuous promise repeats on a schedule, such as daily or weekly. Every due date is tracked separately, so one missed occurrence does not end the promise.",
  },
  {
    question: "What does the grace period do?",
    answer:
      "The grace period is extra time after a deadline passes. You can still fulfill the promise during it before it counts as missed.",
  },
  {
    question: "How do I keep important promises at the top?",
    answer:
      "Tap the star on a promise card on your dashboard. Prioritized promises always stay at the top of your list.",
  },
  {
    question: "Can I change a promise after creating it?",
    answer:
      "Yes. Open the promise and choose “Edit promise” to update its title, details, priority, due date, notes and the promiser’s information.",
  },
  {
    question: "What happens when I delete a promise?",
    answer:
      "Deleting removes the promise and its full history, and it cannot be undone. You will always be asked to confirm first.",
  },
];

const topics = [
  {
    id: "Question",
    icon: FiHelpCircle,
    placeholder: "What would you like to know?",
  },
  {
    id: "Feedback",
    icon: FiHeart,
    placeholder: "What is working well, and what could be better?",
  },
  {
    id: "Problem",
    icon: FiAlertTriangle,
    placeholder:
      "What happened? Tell us what you were doing, what you expected, and what you saw instead.",
  },
  {
    id: "Other",
    icon: FiMessageSquare,
    placeholder: "Tell us what is on your mind.",
  },
];

const MESSAGE_LIMIT = 1500;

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
const inputCls =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-normal text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";
const textareaCls =
  "mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-normal leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";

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

function Contact() {
  const [topic, setTopic] = useState("Question");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [faqQuery, setFaqQuery] = useState("");

  const activeTopic = topics.find((item) => item.id === topic) || topics[0];

  const normalizedFaqQuery = faqQuery.trim().toLowerCase();
  const visibleFaqs = faqs.filter(
    (item) =>
      !normalizedFaqQuery ||
      item.question.toLowerCase().includes(normalizedFaqQuery) ||
      item.answer.toLowerCase().includes(normalizedFaqQuery),
  );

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

  function buildMessage() {
    const lines = [message.trim()];
    if (name.trim()) lines.push("", `— ${name.trim()}`);
    return lines.join("\n");
  }

  function submitHandler(event) {
    event.preventDefault();
    if (!contactEmail) return;
    if (!message.trim()) {
      toast.error("Please write a message first.");
      return;
    }
    const subject = `[Promise Keeper] ${topic}`;
    const href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage())}`;
    toast.success("Opening your email app…");
    window.location.href = href;
  }

  return (
    <main className="relative min-h-[65vh] overflow-x-clip bg-slate-950 px-4 py-6 text-slate-200 sm:px-6 sm:py-10 lg:px-8">
      <style>{animationStyles}</style>
      <Backdrop />

      <div className="relative mx-auto max-w-6xl">
        {/* Hero */}
        <header className="pg-fade-up relative mb-8 rounded-3xl bg-gradient-to-br from-white/30 via-white/5 to-fuchsia-400/30 p-px">
          <div className="relative overflow-hidden rounded-[23px] bg-slate-950/85 px-6 py-9 backdrop-blur-xl sm:px-10 sm:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60" style={dotGridStyle} />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10 blur-2xl" />
            <FiMail aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-3 size-40 rotate-12 text-white/[0.04] sm:size-52" />
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-200 ring-1 ring-white/10">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
                </span>
                Contact Promise Keeper
              </span>
              <h1 className="mb-0 mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                How can we <span className="pg-shimmer">help?</span>
              </h1>
              <p className="mb-0 mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Find a quick path to the part of Promise Keeper you need. For questions or feedback, you can send us a note and we’ll be glad to hear from you.
              </p>
              <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
                <a
                  href="#faq"
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 ${focusRing}`}
                >
                  <FiHelpCircle aria-hidden="true" /> Browse quick answers
                </a>
                {contactEmail && (
                  <a
                    href="#send-message"
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-fuchsia-500/50 ${focusRing}`}
                  >
                    <FiSend aria-hidden="true" /> Send us a message
                  </a>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Message form (shown first on phones) */}
          <aside id="send-message" className="pg-fade-up relative order-1 scroll-mt-4 lg:order-2 lg:sticky lg:top-6" style={{ animationDelay: "120ms" }}>
            <div aria-hidden="true" className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-violet-500/40 via-fuchsia-500/30 to-cyan-400/30 blur-xl" />
            <div className="relative rounded-3xl bg-white p-6 pt-8 shadow-2xl shadow-violet-950/50 sm:p-7 sm:pt-9">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-600">Get in touch</span>
              <h2 className="mb-0 mt-1 text-2xl font-bold text-slate-900">Send us a message</h2>

              {contactEmail ? (
                <>
                  <p className="mb-0 mt-2 text-sm leading-6 text-slate-500">
                    Questions, ideas, or feedback? Write your note below and we’ll open your email app with it ready to send.
                  </p>

                  <form onSubmit={submitHandler} className="mt-6 space-y-5">
                    <fieldset className="m-0 border-0 p-0">
                      <legend className="mb-2 p-0 text-xs font-semibold text-slate-600">What is this about?</legend>
                      <div className="flex flex-wrap gap-2">
                        {topics.map(({ id, icon: Icon }) => {
                          const isActive = id === topic;
                          return (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={isActive}
                              onClick={() => setTopic(id)}
                              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                isActive
                                  ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-fuchsia-500/25"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              <Icon aria-hidden="true" />
                              {id}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <label className="block text-xs font-semibold text-slate-600" htmlFor="contact-name">
                      Your name <span className="font-normal text-slate-400">(optional)</span>
                      <input
                        id="contact-name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="How should we address you?"
                        autoComplete="name"
                        className={inputCls}
                      />
                    </label>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600" htmlFor="contact-message">
                        Your message
                        <textarea
                          id="contact-message"
                          value={message}
                          onChange={(event) => setMessage(event.target.value)}
                          maxLength={MESSAGE_LIMIT}
                          rows={6}
                          required
                          placeholder={activeTopic.placeholder}
                          className={textareaCls}
                        />
                      </label>
                      <p className="mb-0 mt-1.5 text-right text-[11px] tabular-nums text-slate-400" aria-live="polite">
                        {message.length} / {MESSAGE_LIMIT}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        type="submit"
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 px-4 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-fuchsia-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                      >
                        <FiSend aria-hidden="true" /> Send message
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!message.trim()) {
                            toast.error("Please write a message first.");
                            return;
                          }
                          copyText(buildMessage(), "Message copied.");
                        }}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      >
                        <FiCopy aria-hidden="true" /> Copy
                      </button>
                    </div>
                  </form>

                  <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 ring-1 ring-slate-200">
                    <FiMail aria-hidden="true" className="shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 break-all text-xs text-slate-600">{contactEmail}</span>
                    <button
                      type="button"
                      onClick={() => copyText(contactEmail, "Email address copied.")}
                      aria-label="Copy email address"
                      className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-violet-50 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                    >
                      <FiCopy aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <p className="mb-0 mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800 ring-1 ring-amber-200">
                  Direct email support is not configured yet. You can still use the links here to manage promises and your account.
                </p>
              )}

              <div className="mt-6 flex gap-3 border-t border-slate-100 pt-5">
                <FiLock aria-hidden="true" className="mt-0.5 shrink-0 text-violet-500" />
                <div>
                  <h3 className="mb-1 text-[11px] font-bold uppercase tracking-widest text-violet-600">A quick note</h3>
                  <p className="mb-0 text-xs leading-6 text-slate-500">Please avoid including passwords or other sensitive account information in support messages.</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="order-2 space-y-10 lg:order-1">
            {/* In-app help */}
            <section aria-labelledby="contact-help-title">
              <div className="mb-5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-300">In-app help</span>
                <h2 id="contact-help-title" className="mb-0 mt-1 text-2xl font-bold text-white">Start here</h2>
              </div>
              <div className="space-y-4">
                {helpTopics.map(({ icon: Icon, title, description, to, linkText, gradient, glow }, index) => (
                  <article
                    key={title}
                    onMouseMove={trackPointer}
                    style={{ animationDelay: `${index * 70}ms` }}
                    className={`${glass} pg-fade-up group relative flex flex-col gap-4 overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.07] sm:flex-row sm:items-start sm:p-6`}
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={spotlightStyle} />
                    <span aria-hidden="true" className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                    <span className={`relative grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl text-white shadow-lg ${gradient} ${glow}`}>
                      <Icon aria-hidden="true" />
                    </span>
                    <div className="relative min-w-0 flex-1">
                      <h3 className="mb-1 text-lg font-bold text-white">{title}</h3>
                      <p className="mb-4 text-sm leading-6 text-slate-400">{description}</p>
                      <Link
                        to={to}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-gradient-to-r hover:from-violet-500 hover:to-fuchsia-500 ${focusRing}`}
                      >
                        {linkText}
                        <FiArrowUpRight aria-hidden="true" className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section id="faq" aria-labelledby="contact-faq-title" className="scroll-mt-6">
              <div className="mb-5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">Quick answers</span>
                <h2 id="contact-faq-title" className="mb-0 mt-1 flex items-center gap-2 text-2xl font-bold text-white">
                  <FiHelpCircle aria-hidden="true" className="text-cyan-300" /> Common questions
                </h2>
              </div>

              <div className="relative mb-4">
                <FiSearch aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={faqQuery}
                  onChange={(event) => setFaqQuery(event.target.value)}
                  placeholder="Search the questions"
                  aria-label="Search common questions"
                  className="h-11 w-full rounded-xl border-0 bg-white/5 pl-10 pr-10 text-sm text-white outline-none ring-1 ring-white/10 transition placeholder:text-slate-500 focus:bg-white/[0.07] focus:ring-2 focus:ring-violet-400"
                />
                {faqQuery && (
                  <button
                    type="button"
                    onClick={() => setFaqQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <FiX aria-hidden="true" />
                  </button>
                )}
              </div>

              {visibleFaqs.length ? (
                <div className="space-y-3">
                  {visibleFaqs.map((item) => (
                    <details key={item.question} className={`${glass} group rounded-2xl open:bg-white/[0.07]`}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 [&::-webkit-details-marker]:hidden">
                        {item.question}
                        <FiChevronDown aria-hidden="true" className="shrink-0 text-slate-400 transition group-open:rotate-180" />
                      </summary>
                      <p className="mb-0 px-5 pb-5 text-sm leading-6 text-slate-400">{item.answer}</p>
                    </details>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-5 py-8 text-center">
                  <p className="mb-1 text-sm font-semibold text-white">No matching questions</p>
                  <p className="mb-0 text-xs leading-5 text-slate-400">
                    {contactEmail
                      ? "Try different words, or send us a message and we’ll help."
                      : "Try different words, or use the links above to find what you need."}
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Contact;
