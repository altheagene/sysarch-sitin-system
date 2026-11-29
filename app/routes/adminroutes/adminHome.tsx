import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import SearchModal from "~/components/searchModal";
import AdminProfileMenu from "~/components/adminProfileMenu";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Dashboard | CCS Sit-In Admin" }];
}

type Totals = { num_of_students: number; active_sitins: number; total_sitins: number };
type PurposeStat = { purpose: string; total: number };
type SitInRecord = {
  sit_in_id: number;
  id_num: number | string;
  first_name: string;
  last_name: string;
  purpose: string;
  lab_room: string;
  pc_num: number | string;
  status: string;
  created_at: string;
};
type Leader = { id_num: number | string; first_name: string; last_name: string; course: string; sit_in_count: number };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PURPOSE_COLORS = ["#5523B5", "#3B82F6", "#10B981", "#F5A524", "#EC4899", "#06B6D4"];

const heading = "font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.01em]";
const card = "bg-white dark:bg-[#17112F] rounded-2xl";

// backend timestamps look like "2026-05-25 11:27:00" (local time)
const toDate = (s: string) => new Date(s.replace(" ", "T"));
const initialsOf = (first = "", last = "") => `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();

export default function AdminDashboard() {
  const [showModal, setShowModal] = useState(false);
  const [totals, setTotals] = useState<Totals>({ num_of_students: 0, active_sitins: 0, total_sitins: 0 });
  const [purposes, setPurposes] = useState<PurposeStat[]>([]);
  const [records, setRecords] = useState<SitInRecord[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);

  useEffect(() => {
    const getJson = (path: string, init?: RequestInit) =>
      fetch(`${SERVER}${path}`, { credentials: "include", ...init }).then(res => (res.ok ? res.json() : null)).catch(() => null);

    getJson("/api/sitin-purpose-stats").then(d => {
      if (!d) return;
      setTotals({ num_of_students: 0, active_sitins: 0, total_sitins: 0, ...d.totals });
      setPurposes(d.stats ?? []);
    });
    getJson("/api/getsitinrecords").then(d => d && setRecords(d.records ?? []));
    getJson("/api/leaderboard").then(d => d && setLeaders(d.leaderboard ?? []));
  }, []);

  // sit-ins per weekday across all records
  const byDay = DAYS.map(day => ({ day, total: 0 }));
  records.forEach(r => { byDay[toDate(r.created_at).getDay()].total++; });
  const busiest = Math.max(...byDay.map(d => d.total));

  const sortedPurposes = [...purposes].sort((a, b) => b.total - a.total);
  const purposeSum = sortedPurposes.reduce((n, p) => n + p.total, 0);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="h-dvh overflow-y-auto bg-[#F3F2F7] dark:bg-[#0E0A1F] font-['DM_Sans',sans-serif] text-[#160D38] dark:text-white">
      {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8">
        {/* header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className={`${heading} text-[1.9rem] font-bold m-0`}>Dashboard</h1>
            <p className="m-0 mt-1 text-[0.92rem] text-gray-500 dark:text-gray-400">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            <IconButton label="Search student" icon="bi-search" onClick={() => setShowModal(true)} />
            <IconButton label="Announcements" icon="bi-bell" to="/admin-announcements" />
            <AdminProfileMenu />
          </div>
        </header>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_330px] gap-6">
          {/* ───────── main column ───────── */}
          <div className="flex flex-col gap-6 min-w-0">
            <div className="grid sm:grid-cols-3 gap-5">
              <StatCard tone="bg-[#E3DAFB] dark:bg-[#5523B5]/25" icon="bi-people" label="Registered students" value={totals.num_of_students} note="All student accounts" />
              <StatCard tone="bg-[#D6E4FF] dark:bg-[#3B82F6]/20" icon="bi-pc-display" label="Active sit-ins" value={totals.active_sitins} note="In the labs right now" />
              <StatCard tone="bg-[#CDEFD9] dark:bg-[#10B981]/20" icon="bi-journal-check" label="Total sit-ins" value={totals.total_sitins} note={sortedPurposes[0] ? `Most common: ${sortedPurposes[0].purpose}` : "All recorded sessions"} />
            </div>

            <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6">
              {/* busiest days */}
              <section className={`${card} p-6`}>
                <CardHeader title="Busiest days" subtitle="Sit-ins by day of the week" action={<Pill to="/sitinreports">View reports</Pill>} />
                {records.length ? (
                  <div className="h-[230px] -ml-4 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={byDay} barSize={24}>
                        <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#9CA3AF" strokeOpacity={0.25} />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#9CA3AF", fontSize: 13 }} />
                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#9CA3AF", fontSize: 12 }} width={40} />
                        <Tooltip
                          cursor={{ fill: "rgba(85,35,181,0.06)" }}
                          contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(22,13,56,0.12)", fontSize: 13 }}
                          formatter={(v) => [v, "Sit-ins"]}
                        />
                        <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                          {byDay.map(d => <Cell key={d.day} fill={d.total === busiest && busiest > 0 ? "#5523B5" : "#C9B8F5"} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : <Empty icon="bi-bar-chart" text="No sit-ins recorded yet." />}
              </section>

              {/* purposes */}
              <section className={`${card} p-6`}>
                <CardHeader title="Sit-in purposes" subtitle={`${purposeSum} sessions across ${sortedPurposes.length} purposes`} />
                {sortedPurposes.length ? (
                  <ul className="list-none m-0 p-0 mt-4 flex flex-col gap-4">
                    {sortedPurposes.slice(0, 5).map((p, i) => {
                      const pct = purposeSum ? Math.round((p.total / purposeSum) * 100) : 0;
                      return (
                        <li key={p.purpose}>
                          <div className="flex justify-between gap-3 text-[0.9rem] mb-1.5">
                            <span className="font-medium truncate">{p.purpose}</span>
                            <span className="text-gray-500 dark:text-gray-400 tabular-nums shrink-0">{p.total} · {pct}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-100 dark:bg-white/[0.06] overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: PURPOSE_COLORS[i % PURPOSE_COLORS.length] }} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : <Empty icon="bi-pie-chart" text="No purposes to show yet." />}
              </section>
            </div>

            {/* recent sit-ins */}
            <section className={`${card} p-6`}>
              <CardHeader title="Recent sit-ins" subtitle="Latest sessions across all labs" action={<Pill to="/sitinrecords">View all</Pill>} />
              {records.length ? (
                <div className="overflow-x-auto mt-3">
                  <table className="w-full text-left text-[0.92rem] border-collapse min-w-[640px]">
                    <thead>
                      <tr className="text-[0.82rem] text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-white/10">
                        <th className="font-medium py-3 pr-4">Student</th>
                        <th className="font-medium py-3 pr-4">Lab · PC</th>
                        <th className="font-medium py-3 pr-4">Purpose</th>
                        <th className="font-medium py-3 pr-4">Date</th>
                        <th className="font-medium py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.slice(0, 6).map(r => (
                        <tr key={r.sit_in_id} className="border-b last:border-0 border-gray-100 dark:border-white/[0.06]">
                          <td className="py-3.5 pr-4">
                            <span className="block font-semibold">{r.first_name} {r.last_name}</span>
                            <span className="block text-[0.8rem] text-gray-500 dark:text-gray-400">{r.id_num}</span>
                          </td>
                          <td className="py-3.5 pr-4 text-gray-700 dark:text-gray-300">{r.lab_room ?? "—"} · PC {r.pc_num}</td>
                          <td className="py-3.5 pr-4 text-gray-700 dark:text-gray-300">{r.purpose}</td>
                          <td className="py-3.5 pr-4 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                            {toDate(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            <span className="text-gray-400"> · {toDate(r.created_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
                          </td>
                          <td className="py-3.5 text-right">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.78rem] font-semibold ${
                              r.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
                            }`}>
                              {r.status === "Active" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <Empty icon="bi-journal" text="Sit-in sessions will appear here." />}
            </section>
          </div>

          {/* ───────── side column ───────── */}
          <div className="flex flex-col gap-6 min-w-0">
            {/* start a sit-in */}
            <section className="relative overflow-hidden rounded-2xl bg-[#21104F] text-white p-6">
              <i className="bi bi-pc-display absolute -right-3 -bottom-5 text-[7rem] text-white/[0.07] pointer-events-none" aria-hidden />
              <p className="m-0 text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-[#F5C424]">Walk-in student?</p>
              <h2 className={`${heading} text-[1.4rem] font-bold m-0 mt-2`}>Start a sit-in</h2>
              <p className="m-0 mt-2 text-[0.92rem] text-white/70 leading-relaxed max-w-[240px]">Find the student by ID, then assign a lab and PC.</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-5 inline-flex items-center gap-2 h-11 px-5 rounded-xl !bg-[#F5C424] hover:!bg-[#FFD43F] !text-[#160D38] font-semibold border-0 hover:!scale-100 transition-colors"
              >
                <i className="bi bi-search" /> Search student
              </button>
            </section>

            <AnnouncementCard />

            {/* top students */}
            <section className={`${card} p-6`}>
              <CardHeader title="Top students" subtitle="Most sit-ins" />
              {leaders.length ? (
                <ul className="list-none m-0 p-0 mt-4 flex flex-col gap-2">
                  {leaders.slice(0, 4).map((s, i) => (
                    <li key={s.id_num} className="flex items-center gap-3 rounded-xl bg-[#F6F5FA] dark:bg-white/[0.04] px-3 py-2.5">
                      <span className="w-9 h-9 rounded-full bg-white dark:bg-white/10 text-[0.8rem] font-bold text-[#5523B5] dark:text-[#C9B6F7] flex items-center justify-center shrink-0">
                        {initialsOf(s.first_name, s.last_name)}
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-[0.9rem] font-semibold truncate">{s.first_name} {s.last_name}</span>
                        <span className="block text-[0.78rem] text-gray-500 dark:text-gray-400">{s.course} · {s.sit_in_count} sit-in{s.sit_in_count === 1 ? "" : "s"}</span>
                      </span>
                      <span className="text-[0.8rem] font-bold text-gray-400 tabular-nums">#{i + 1}</span>
                    </li>
                  ))}
                </ul>
              ) : <Empty icon="bi-trophy" text="No students yet." />}
              <Link to="/students" className="mt-4 flex items-center justify-center gap-2 h-10 rounded-xl bg-[#EDE7FB] dark:bg-[#5523B5]/25 text-[#3D1A8C] dark:text-[#D9CCFA] text-[0.88rem] font-semibold no-underline hover:bg-[#E2D8FA] transition-colors">
                <i className="bi bi-people" /> View all students
              </Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── pieces ───────────── */
function StatCard({ tone, icon, label, value, note }: { tone: string; icon: string; label: string; value: number; note: string }) {
  return (
    <section className={`${tone} rounded-2xl p-5`}>
      <p className="m-0 flex items-center gap-2 text-[0.9rem] font-semibold">
        <span className="w-8 h-8 rounded-full bg-white/70 dark:bg-white/10 flex items-center justify-center text-[0.9rem]"><i className={`bi ${icon}`} /></span>
        {label}
      </p>
      <p className={`${heading} m-0 mt-4 text-[2.1rem] font-bold leading-none tabular-nums`}>{value.toLocaleString()}</p>
      <p className="m-0 mt-2 text-[0.82rem] text-[#160D38]/65 dark:text-white/60 truncate">{note}</p>
    </section>
  );
}

function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className={`${heading} m-0 text-[1.15rem] font-bold`}>{title}</h2>
        {subtitle && <p className="m-0 mt-0.5 text-[0.85rem] text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Pill({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="shrink-0 inline-flex items-center h-8 px-3.5 rounded-lg bg-[#F5C424] hover:bg-[#FFD43F] text-[#160D38] text-[0.82rem] font-semibold no-underline transition-colors">
      {children}
    </Link>
  );
}

function IconButton({ label, icon, onClick, to }: { label: string; icon: string; onClick?: () => void; to?: string }) {
  const cls = "w-11 h-11 rounded-xl !bg-white dark:!bg-white/[0.05] !border !border-gray-200 dark:!border-white/10 !text-[#160D38] dark:!text-white flex items-center justify-center hover:!bg-gray-50 dark:hover:!bg-white/10 hover:!scale-100 transition-colors no-underline";
  return to
    ? <Link to={to} aria-label={label} title={label} className={cls}><i className={`bi ${icon}`} /></Link>
    : <button type="button" aria-label={label} title={label} onClick={onClick} className={cls}><i className={`bi ${icon}`} /></button>;
}

function Empty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="py-10 flex flex-col items-center gap-2 text-gray-400">
      <i className={`bi ${icon} text-[1.6rem]`} />
      <p className="m-0 text-[0.9rem]">{text}</p>
    </div>
  );
}

/* compact composer; posts to the same endpoint as before, with inline feedback instead of alert() */
function AnnouncementCard() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [posting, setPosting] = useState(false);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setStatus({ tone: "error", text: "Add a title and a message first." });
      return;
    }
    setPosting(true);
    setStatus(null);
    try {
      const res = await fetch(`${SERVER}/api/admin/announcement`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setTitle("");
      setBody("");
      setStatus({ tone: "ok", text: "Posted. Students will see it on their dashboard." });
    } catch (err) {
      setStatus({ tone: "error", text: (err as Error).message || "Couldn't post the announcement. Try again." });
    } finally {
      setPosting(false);
    }
  }

  const field = "w-full rounded-xl !bg-[#F6F5FA] dark:!bg-white/[0.04] !border !border-transparent dark:!border-white/10 px-3.5 text-[0.92rem] text-[#160D38] dark:text-white placeholder:text-gray-400 focus:outline-none focus:!border-[#5523B5] focus:!bg-white dark:focus:!bg-transparent transition";

  return (
    <section className={`${card} p-6`}>
      <CardHeader title="Post an announcement" subtitle="Shown to every student" action={
        <Link to="/admin-announcements" className="text-[0.82rem] font-semibold text-gray-500 dark:text-gray-400 no-underline hover:text-[#160D38] dark:hover:text-white">Manage</Link>
      } />
      <form onSubmit={post} className="mt-4 flex flex-col gap-2.5">
        <input aria-label="Announcement title" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} className={`${field} h-11`} />
        <textarea aria-label="Announcement message" placeholder="Write a message…" value={body} onChange={e => setBody(e.target.value)} rows={3} className={`${field} py-2.5 resize-none`} />
        {status && (
          <p role="status" className={`m-0 text-[0.82rem] ${status.tone === "ok" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{status.text}</p>
        )}
        <button type="submit" disabled={posting} className="mt-1 h-11 rounded-xl !bg-[#160D38] dark:!bg-white !text-white dark:!text-[#160D38] font-semibold text-[0.92rem] border-0 hover:!scale-100 hover:opacity-90 disabled:opacity-60 transition-opacity">
          {posting ? "Posting…" : "Post announcement"}
        </button>
      </form>
    </section>
  );
}
