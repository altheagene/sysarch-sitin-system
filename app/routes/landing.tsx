import { Link } from "react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import SERVER from "../config";

/* ───────────────────────── types ───────────────────────── */
type Lab = { lab_id: number; lab_room: string; software: string | null; total: number; available: number };
type Leader = { first_name: string; last_name: string; course: string; sit_in_count: number };
type Testimonial = { testimonial_id: number; first_name: string; last_name: string; message: string };

/* ───────────────────────── design tokens ─────────────────────────
   deep   #21104F  – primary violet (hero overlay, bands, footer)
   ink    #160D38  – headings
   violet #5523B5  – secondary buttons, accents
   gold   #DDB64E  – primary call-to-action
   lav    #F5F2FC  – soft section background                         */
const heading = "font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.01em]";
const container = "max-w-6xl mx-auto px-5 md:px-8";
const goldBtn = "group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#DDB64E] hover:bg-[#E6C46A] active:scale-[0.98] text-[#160D38] font-semibold no-underline shadow-[0_8px_20px_rgba(221,182,78,0.18)] transition-[background-color,transform] duration-200";
/* arrow that nudges right when its button is hovered */
const Arrow = () => <i className="bi bi-arrow-right transition-transform duration-200 group-hover:translate-x-1" aria-hidden />;
/* "Maria S." – the landing page never shows a full name */
const shortName = (first?: string, last?: string) => [first, last ? `${last.replace(/\.$/, "")[0]}.` : ""].filter(Boolean).join(" ");
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const NAV_LINKS = [
  { href: "#labs", label: "Laboratories" },
  { href: "#how", label: "How it works" },
  { href: "#stories", label: "Student stories" },
];

const STEPS = [
  { icon: "bi-person-vcard", title: "Register with your ID", body: "Create an account using your UC ID number, course and year level." },
  { icon: "bi-calendar2-check", title: "Reserve a workstation", body: "Pick a laboratory, an available PC and a time slot, then submit your request." },
  { icon: "bi-door-open", title: "Check in and learn", body: "Once approved, the lab admin starts your sit-in session when you arrive." },
];

/* ───────────────────────── helpers ───────────────────────── */
function SectionHeader({ eyebrow, title, sub, light = false }: { eyebrow: string; title: ReactNode; sub?: string; light?: boolean }) {
  return (
    <div className="reveal text-center max-w-2xl mx-auto mb-12">
      <p className={`text-[0.75rem] font-bold tracking-[0.18em] uppercase mb-3 ${light ? "text-[#DDB64E]" : "text-[#5523B5] dark:text-[#B79CF5]"}`}>{eyebrow}</p>
      <h2 className={`${heading} text-[1.9rem] md:text-[2.4rem] font-extrabold leading-tight m-0 ${light ? "text-white" : "text-[#160D38] dark:text-white"}`}>{title}</h2>
      {sub && <p className={`mt-3 mb-0 text-[1rem] ${light ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>{sub}</p>}
    </div>
  );
}

/* Logos live in /public/logos (Devicon, MIT · Simple Icons, CC0). Order matters: VS Code before Visual Studio. */
const LOGOS: [RegExp, string][] = [
  [/visual\s*studio\s*code|vs\s*code/i, "/logos/vscode.svg"],
  [/visual\s*studio/i, "/logos/visualstudio.svg"],
  [/chrome/i, "/logos/chrome.svg"],
  [/mysql/i, "/logos/mysql.svg"],
  [/sublime/i, "/logos/sublimetext.svg"],
  [/x+amp+/i, "/logos/xampp.svg"],
  [/cisco|packet\s*tracer/i, "/logos/cisco.svg"],
];
const logoFor = (name: string) => LOGOS.find(([re]) => re.test(name))?.[1];

function SoftwareLogo({ name, size }: { name: string; size: string }) {
  const src = logoFor(name);
  return src
    ? <img src={src} alt="" aria-hidden className={`${size} object-contain shrink-0 dark:bg-white dark:rounded-[4px] dark:p-[2px]`} />
    : <i className={`bi bi-window-stack text-[#5523B5] dark:text-[#B79CF5] shrink-0`} />;
}

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    setDark(isDark);
    try { localStorage.setItem("theme", isDark ? "dark" : "light"); } catch {}
  };
  return { dark, toggle };
}

/* fades sections in as they scroll into view; re-scans when `deps` change (new cards rendered) */
function useReveal(deps: unknown[]) {
  useEffect(() => {
    document.documentElement.classList.add("reveal-ready");
    const els = [...document.querySelectorAll<HTMLElement>(".reveal:not(.is-in), .reveal-group:not(.is-in)")];
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => () => document.documentElement.classList.remove("reveal-ready"), []);
}

/* counts from 0 to `target` once `run` is true (instant with reduced motion) */
function useCountUp(target: number, run: boolean, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reduceMotion()) { setV(target); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v;
}

/* ───────────────────────── page ───────────────────────── */
export default function Landing() {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [labsLoaded, setLabsLoaded] = useState(false);
  const [leaderboard, setLeaderboard] = useState<Leader[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [story, setStory] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { dark, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const getJson = (path: string) => fetch(`${SERVER}${path}`, { credentials: "include" }).then(r => r.json());

    Promise.all([getJson("/api/laboratories"), getJson("/api/labs/availability").catch(() => null)])
      .then(async ([rows, avail]: [Omit<Lab, "total" | "available">[], { labs?: { lab_id: number; total: number; available: number }[] } | null]) => {
        // free = available and not in an active sit-in (server side)
        if (avail?.labs) {
          const byId = new Map(avail.labs.map(a => [a.lab_id, a]));
          return rows.map(lab => ({ ...lab, total: byId.get(lab.lab_id)?.total ?? 0, available: byId.get(lab.lab_id)?.available ?? 0 }));
        }
        // older backend: count PCs marked available
        return Promise.all(rows.map(async lab => {
          try {
            const { pcs = [] } = await getJson(`/api/pcs/${lab.lab_id}`);
            const active = pcs.filter((p: any) => p.is_active !== 0);
            return { ...lab, total: active.length, available: active.filter((p: any) => p.status === "available").length };
          } catch {
            return { ...lab, total: 0, available: 0 };
          }
        }));
      })
      .then(withPcs => setLabs(withPcs.sort((a, b) => a.lab_room.localeCompare(b.lab_room, undefined, { numeric: true }))))
      .catch(() => setLabs([]))
      .finally(() => setLabsLoaded(true));

    getJson("/api/leaderboard").then(d => setLeaderboard(d.leaderboard || [])).catch(() => {});
    getJson("/api/testimonials").then(d => setTestimonials(d.testimonials || [])).catch(() => {});
  }, []);

  const totalPcs = labs.reduce((n, l) => n + l.total, 0);
  const availablePcs = labs.reduce((n, l) => n + l.available, 0);
  const softwareList = useMemo(() => {
    const seen = new Map<string, string>();
    labs.forEach(l => (l.software || "").split(",").map(s => s.trim()).filter(Boolean)
      .forEach(s => { if (!seen.has(s.toLowerCase())) seen.set(s.toLowerCase(), s); }));
    return [...seen.values()].sort();
  }, [labs]);
  const stories = testimonials.slice(0, 5);
  const current = stories[story];

  // testimonials advance every 7s, paused while hovered or focused, never with reduced motion
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (stories.length < 2 || paused || reduceMotion()) return;
    const t = setInterval(() => setStory(i => (i + 1) % stories.length), 7000);
    return () => clearInterval(t);
  }, [stories.length, paused]);

  const nLabs = useCountUp(labs.length, labsLoaded);
  const nPcs = useCountUp(totalPcs, labsLoaded);
  const nFree = useCountUp(availablePcs, labsLoaded);
  useReveal([labs.length, leaderboard.length, stories.length]);

  return (
    <div className="font-['DM_Sans',sans-serif] bg-white dark:bg-[#0E0A1F] text-[#160D38] dark:text-gray-100 min-h-screen overflow-x-hidden">

      {/* ═════════ NAV (transparent over hero, solid on scroll) ═════════ */}
      <nav className={`fixed top-0 inset-x-0 z-50 border-0 transition-all duration-300 ${scrolled || menuOpen ? "bg-[#21104F]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(20,10,60,0.25)]" : "bg-transparent"}`}>
        <div className={`${container} h-[72px] flex items-center justify-between gap-6`}>
          <Link to="/" className="flex items-center gap-3 no-underline shrink-0">
            <img src="/images/ccs_logo.png" alt="CCS logo" className="h-10 w-auto" />
            <span className="leading-tight">
              <span className={`${heading} block text-[1.05rem] font-extrabold text-white`}>CCS SIT-IN</span>
              <span className="block text-[0.66rem] tracking-[0.16em] uppercase text-white/70 font-semibold">Monitoring System</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map(l => (
              <a key={l.href} href={l.href} className="text-[0.88rem] font-medium text-white/80 no-underline hover:text-white transition-colors">{l.label}</a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10">
              <i className={`bi ${dark ? "bi-sun" : "bi-moon"}`} />
            </button>
            <Link to="/login" className="hidden sm:inline-flex px-4 py-2 rounded-lg text-[0.85rem] font-semibold text-white no-underline hover:bg-white/10 transition-colors">Sign In</Link>
            <Link to="/register" className="hidden sm:inline-flex px-4 py-2 rounded-lg text-[0.85rem] font-semibold no-underline bg-[#DDB64E] text-[#160D38] hover:bg-[#E6C46A] transition-colors">Register</Link>
            <button onClick={() => setMenuOpen(o => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-white hover:bg-white/10">
              <i className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"} text-xl`} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-white/10">
            <div className={`${container} py-3 flex flex-col`}>
              {NAV_LINKS.map(l => (
                <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="py-2.5 text-[0.95rem] font-medium text-white/90 no-underline">{l.label}</a>
              ))}
              <div className="flex gap-2 pt-3 pb-1 sm:hidden">
                <Link to="/login" className="flex-1 text-center py-2.5 rounded-lg font-semibold text-white border border-white/30 no-underline">Sign In</Link>
                <Link to="/register" className="flex-1 text-center py-2.5 rounded-lg font-semibold text-[#160D38] bg-[#DDB64E] no-underline">Register</Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* ═════════ HERO ═════════ */}
      <header className="relative min-h-[640px] md:min-h-[700px] flex items-center overflow-hidden">
        <img src="/images/comp_lab.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140A38]/95 via-[#21104F]/90 to-[#21104F]/70" />

        <div className={`${container} relative w-full pt-32 pb-36 md:pb-40`}>
          <div className="max-w-2xl">
            <p className="l-rise inline-flex items-center gap-2 text-[0.8rem] font-semibold text-white/85 mb-5">
              <span className="w-7 h-[2px] bg-[#DDB64E]" />
              University of Cebu · College of Computer Studies
            </p>
            <h1 style={{ "--d": "80ms" } as React.CSSProperties} className={`l-rise ${heading} text-white text-[2.4rem] sm:text-[3rem] md:text-[3.6rem] font-extrabold leading-[1.08] mb-5`}>
              Your Seat in the <span className="text-[#DDB64E]">CCS Labs</span> Starts Here
            </h1>
            <p style={{ "--d": "180ms" } as React.CSSProperties} className="l-rise text-white/80 text-[1.05rem] md:text-[1.1rem] leading-[1.7] max-w-xl mb-9">
              Reserve a workstation, check what's available, and keep track of every sit-in session —
              the official laboratory portal for CCS students.
            </p>
            <div style={{ "--d": "280ms" } as React.CSSProperties} className="l-rise flex flex-wrap gap-3 mb-12">
              <Link to="/login" className={goldBtn}>Reserve a Seat <Arrow /></Link>
              <a href="#labs" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/40 text-white font-semibold no-underline hover:bg-white/10 transition-colors">
                Explore Laboratories
              </a>
            </div>

            <div style={{ "--d": "380ms" } as React.CSSProperties} className="l-rise grid grid-cols-3 gap-4 sm:gap-10 max-w-lg">
              {[
                { v: labsLoaded ? nLabs : "—", l: "CCS laboratories" },
                { v: labsLoaded ? nPcs : "—", l: "Workstations" },
                { v: labsLoaded ? nFree : "—", l: "Free right now", live: true },
              ].map(s => (
                <div key={s.l}>
                  <p className={`${heading} text-white text-[1.7rem] sm:text-[2rem] font-extrabold m-0 leading-none tabular-nums`}>{s.v}</p>
                  <p className="text-white/65 text-[0.78rem] sm:text-[0.85rem] mt-1.5 mb-0 flex items-center gap-1.5">{s.live && labsLoaded && <span className="live-dot" aria-hidden />}{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ═════════ SOFTWARE STRIP (overlaps hero) ═════════ */}
      <section className="relative z-10 -mt-20">
        <div className={container}>
          <div style={{ "--d": "450ms" } as React.CSSProperties} className="l-rise rounded-2xl bg-white dark:bg-[#1A1338] border border-gray-100 dark:border-white/10 shadow-[0_20px_60px_rgba(30,15,80,0.15)] px-6 md:px-10 py-7 text-center">
            <p className={`${heading} text-[1rem] md:text-[1.1rem] font-bold text-[#160D38] dark:text-white mb-5`}>
              Industry tools installed across our {labsLoaded ? labs.length : ""} laboratories
            </p>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
              {softwareList.length ? softwareList.map((s, i) => (
                <span key={s} style={{ "--d": `${i * 45}ms` } as React.CSSProperties} className="l-rise inline-flex items-center gap-2 text-[0.95rem] font-bold text-gray-500 dark:text-gray-300">
                  <SoftwareLogo name={s} size="w-6 h-6" />{s}
                </span>
              )) : <span className="text-gray-400">{labsLoaded ? "No software listed yet." : "Loading…"}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ LABORATORIES ═════════ */}
      <section id="labs" className="pt-24 pb-20 md:pb-24 scroll-mt-16">
        <div className={container}>
          <SectionHeader eyebrow="Our laboratories" title="Find an Open Workstation" sub="Live availability for every CCS laboratory, updated by the lab office." />

          {labsLoaded && labs.length === 0 && <p className="text-center text-gray-500">Laboratory information is unavailable right now.</p>}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {labs.map((lab, i) => {
              const pct = lab.total ? Math.round((lab.available / lab.total) * 100) : 0;
              const software = (lab.software || "").split(",").map(s => s.trim()).filter(Boolean);
              return (
                <div key={lab.lab_id} className="reveal" style={{ "--d": `${(i % 3) * 90}ms` } as React.CSSProperties}>
                <article className="group h-full rounded-2xl overflow-hidden bg-white dark:bg-[#17112F] border border-gray-100 dark:border-white/10 shadow-[0_10px_30px_rgba(30,15,80,0.08)] hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(30,15,80,0.15)] transition-all duration-300 flex flex-col">
                  <div className="relative h-36 bg-gradient-to-br from-[#21104F] to-[#5523B5] overflow-hidden">
                    <i className="bi bi-pc-display absolute -right-3 -bottom-6 text-[7rem] text-white/10" />
                    <div className="relative p-5 flex items-start justify-between h-full">
                      <div>
                        <p className="text-white/70 text-[0.7rem] font-bold tracking-[0.16em] uppercase m-0">Room</p>
                        <p className={`${heading} text-white text-[2.4rem] font-extrabold m-0 leading-none mt-1`}>{lab.lab_room}</p>
                      </div>
                      <span className={`text-[0.72rem] font-bold px-2.5 py-1 rounded-full ${lab.available > 0 ? "bg-[#DDB64E] text-[#160D38]" : "bg-white/20 text-white"}`}>
                        {lab.available > 0 ? `${lab.available} open` : "Full"}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-[0.72rem] font-bold tracking-[0.12em] uppercase text-[#5523B5] dark:text-[#B79CF5] mb-2">Installed software</p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {software.slice(0, 4).map(s => (
                        <span key={s} className="inline-flex items-center gap-1.5 text-[0.75rem] px-2 py-1 rounded-md bg-[#F5F2FC] text-[#3E1F8A] dark:bg-white/10 dark:text-[#D6C8FA]">
                          <SoftwareLogo name={s} size="w-3.5 h-3.5" />{s}
                        </span>
                      ))}
                      {software.length > 4 && <span className="text-[0.75rem] px-2 py-1 rounded-md text-gray-500">+{software.length - 4} more</span>}
                      {!software.length && <span className="text-[0.8rem] text-gray-400">None listed</span>}
                    </div>

                    <div className="mt-auto">
                      <div className="h-1.5 rounded-full bg-[#EDE8FA] dark:bg-white/10 overflow-hidden mb-4">
                        <div className="reveal-bar h-full rounded-full bg-[#5523B5]" style={{ "--w": `${pct}%` } as React.CSSProperties} />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="m-0 text-[0.85rem] text-gray-600 dark:text-gray-300">
                          <span className="font-bold text-[#160D38] dark:text-white">{lab.available}</span> / {lab.total} PCs free
                        </p>
                        <Link to="/login" className="px-4 py-2 rounded-lg bg-[#DDB64E] hover:bg-[#E6C46A] text-[#160D38] text-[0.82rem] font-bold no-underline transition-colors">Reserve</Link>
                      </div>
                    </div>
                  </div>
                </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════ HOW IT WORKS ═════════ */}
      <section id="how" className="py-20 md:py-24 bg-[#F5F2FC] dark:bg-[#140E2B] scroll-mt-16">
        <div className={container}>
          <SectionHeader eyebrow="How it works" title="Three Steps to Your Sit-In" sub="From sign-up to your first session in minutes." />
          <div className="reveal-group grid md:grid-cols-3 gap-6 relative">
            <div className="draw-line hidden md:block absolute top-9 left-[16%] right-[16%] border-t-2 border-dashed border-[#5523B5]/25" />
            {STEPS.map((s, i) => (
              <div key={s.title} style={{ "--d": `${i * 380}ms` } as React.CSSProperties} className="reveal-child relative text-center px-4">
                <div className="relative mx-auto w-[72px] h-[72px] rounded-full bg-white dark:bg-[#1A1338] shadow-[0_10px_30px_rgba(30,15,80,0.12)] flex items-center justify-center text-[1.6rem] text-[#5523B5] dark:text-[#B79CF5] mb-5">
                  <i className={`bi ${s.icon}`} />
                  <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#DDB64E] text-[#160D38] text-[0.8rem] font-extrabold flex items-center justify-center">{i + 1}</span>
                </div>
                <h3 className={`${heading} text-[1.1rem] font-bold mb-2`}>{s.title}</h3>
                <p className="text-[0.93rem] leading-relaxed text-gray-600 dark:text-gray-400 m-0 max-w-[280px] mx-auto">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ STUDENT STORIES ═════════ */}
      <section id="stories" className="py-20 md:py-24 scroll-mt-16">
        <div className={container}>
          <SectionHeader eyebrow="Student success stories" title="Built by Students, for Students" sub="Hear from CCS students and meet this term's most active lab users." />

          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6 items-stretch">
            {/* leaderboard */}
            <div className="reveal rounded-2xl bg-white dark:bg-[#17112F] border border-gray-100 dark:border-white/10 shadow-[0_10px_30px_rgba(30,15,80,0.08)] p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 rounded-xl bg-[#DDB64E]/20 text-[#B8860B] dark:text-[#DDB64E] flex items-center justify-center"><i className="bi bi-trophy" /></span>
                <h3 className={`${heading} text-[1.1rem] font-bold m-0`}>Top sit-in students</h3>
              </div>
              {leaderboard.length === 0 && <p className="text-gray-500 m-0">No sit-ins recorded yet.</p>}
              <ol className="m-0 p-0 list-none">
                {leaderboard.slice(0, 5).map((s, i) => (
                  <li key={i} className="flex items-center gap-4 py-3 border-b last:border-b-0 border-gray-100 dark:border-white/5">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[0.85rem] font-extrabold shrink-0 ${i === 0 ? "bg-[#DDB64E] text-[#160D38]" : "bg-[#F5F2FC] dark:bg-white/10 text-[#5523B5] dark:text-[#D6C8FA]"}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="m-0 font-semibold truncate">{shortName(s.first_name, s.last_name)}</p>
                      <p className="m-0 text-[0.78rem] text-gray-500 dark:text-gray-400">{s.course}</p>
                    </div>
                    <p className="m-0 text-[0.85rem] text-gray-500 dark:text-gray-400 shrink-0"><span className="font-bold text-[#160D38] dark:text-white">{s.sit_in_count}</span> sit-ins</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* testimonial card */}
            <div style={{ "--d": "120ms" } as React.CSSProperties} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} className="reveal relative rounded-2xl bg-[#21104F] text-white p-8 md:p-10 overflow-hidden flex flex-col">
              <i className="bi bi-quote absolute -top-6 right-4 text-[9rem] text-white/[0.07] leading-none" />
              <p className="text-[0.75rem] font-bold tracking-[0.16em] uppercase text-[#DDB64E] mb-5">What students say</p>
              {current ? (
                <>
                  <div key={story} className="l-swap flex-1 flex items-center" aria-live="polite">
                    <blockquote className={`${heading} m-0 text-[1.3rem] md:text-[1.6rem] font-semibold leading-relaxed`}>
                      “{current.message}”
                    </blockquote>
                  </div>
                  <div className="flex items-center justify-between gap-4 mt-8">
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-full bg-[#DDB64E] text-[#160D38] font-extrabold flex items-center justify-center">
                        {current.first_name?.[0]}{current.last_name?.[0]}
                      </span>
                      <div>
                        <p className="m-0 font-semibold">{shortName(current.first_name, current.last_name)}</p>
                        <p className="m-0 text-[0.8rem] text-white/60">CCS student</p>
                      </div>
                    </div>
                    {stories.length > 1 && (
                      <div className="flex gap-2">
                        <button aria-label="Previous story" onClick={() => setStory(i => (i - 1 + stories.length) % stories.length)}
                          className="w-10 h-10 rounded-full border border-white/25 text-white hover:bg-white/10 flex items-center justify-center"><i className="bi bi-chevron-left" /></button>
                        <button aria-label="Next story" onClick={() => setStory(i => (i + 1) % stories.length)}
                          className="w-10 h-10 rounded-full bg-[#5523B5] text-white hover:bg-[#6430C7] flex items-center justify-center"><i className="bi bi-chevron-right" /></button>
                      </div>
                    )}
                  </div>
                  {stories.length > 1 && (
                    <div className="flex gap-1.5 mt-6">
                      {stories.map((_, i) => (
                        <span key={i} className={`h-1.5 rounded-full transition-all ${i === story ? "w-6 bg-[#DDB64E]" : "w-1.5 bg-white/30"}`} />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-white/70 m-0">No testimonials yet. Be the first to share your experience.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ CTA ═════════ */}
      <section className="pb-20 md:pb-24">
        <div className={container}>
          <div className="reveal relative overflow-hidden rounded-3xl bg-[#21104F] px-6 md:px-14 py-12 md:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-[#5523B5]/40 blur-2xl pointer-events-none" />
            <div className="absolute right-40 -bottom-24 w-56 h-56 rounded-full border-[30px] border-white/[0.05] pointer-events-none" />
            <div className="relative max-w-xl">
              <h2 className={`${heading} text-white text-[1.7rem] md:text-[2.2rem] font-extrabold leading-tight m-0`}>
                Ready to Start Your Next <span className="text-[#DDB64E]">Lab Session?</span>
              </h2>
              <p className="text-white/70 mt-3 mb-0">Sign in to reserve a workstation, or create an account with your UC ID.</p>
            </div>
            <div className="relative flex flex-wrap gap-3">
              <Link to="/register" className={goldBtn}>Create Account <Arrow /></Link>
              <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/40 text-white font-semibold no-underline hover:bg-white/10 transition-colors">Sign In</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ FOOTER ═════════ */}
      <footer className="bg-[#140A38] text-white/70">
        <div className={`${container} py-14 grid sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr] gap-10`}>
          <div>
            <div className="inline-flex items-center gap-3 mb-5 bg-white rounded-xl px-3 py-2">
              <img src="/images/uc_logo.png" alt="University of Cebu logo" className="h-9 w-auto" />
              <img src="/images/ccs_logo.png" alt="CCS logo" className="h-9 w-auto" />
            </div>
            <p className={`${heading} text-white font-bold m-0`}>College of Computer Studies</p>
            <p className="text-[0.9rem] m-0">University of Cebu</p>
            <p className="text-[0.88rem] mt-4 mb-0 max-w-xs leading-relaxed">
              The official sit-in monitoring and laboratory reservation system of the CCS laboratories.
            </p>
          </div>
          <div>
            <p className="text-white text-[0.75rem] tracking-[0.14em] uppercase font-bold mb-4">Explore</p>
            <ul className="m-0 p-0 list-none grid gap-2 text-[0.9rem]">
              {NAV_LINKS.map(l => <li key={l.href}><a href={l.href} className="text-white/70 no-underline hover:text-[#DDB64E]">{l.label}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="text-white text-[0.75rem] tracking-[0.14em] uppercase font-bold mb-4">Account</p>
            <ul className="m-0 p-0 list-none grid gap-2 text-[0.9rem]">
              <li><Link to="/login" className="text-white/70 no-underline hover:text-[#DDB64E]">Sign in</Link></li>
              <li><Link to="/register" className="text-white/70 no-underline hover:text-[#DDB64E]">Register</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className={`${container} py-5 text-[0.8rem] flex flex-wrap justify-between gap-2`}>
            <span>© {new Date().getFullYear()} College of Computer Studies, University of Cebu</span>
            <span>CCS Sit-In Monitoring System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
