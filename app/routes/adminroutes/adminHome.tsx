import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import SearchModal from "~/components/searchModal";
import { AdminPage, Badge, Button, ButtonLink, Card, CardHeader, Empty, Pill, StatCard, fmtDate, fmtTime, inputCls, parseDate, table, textareaCls } from "~/components/admin/ui";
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
const initialsOf = (first = "", last = "") => `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();

export default function AdminDashboard() {
  const [showModal, setShowModal] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [totals, setTotals] = useState<Totals>({ num_of_students: 0, active_sitins: 0, total_sitins: 0 });
  const [purposes, setPurposes] = useState<PurposeStat[]>([]);
  const [records, setRecords] = useState<SitInRecord[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  // rendered after mount so the server and browser agree on the greeting and date
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const getJson = (path: string) =>
      fetch(`${SERVER}${path}`, { credentials: "include" }).then(res => (res.ok ? res.json() : null)).catch(() => null);

    Promise.all([
      getJson("/api/sitin-purpose-stats").then(d => {
        if (!d) return;
        setTotals({ num_of_students: 0, active_sitins: 0, total_sitins: 0, ...d.totals });
        setPurposes(d.stats ?? []);
      }),
      getJson("/api/getsitinrecords").then(d => d && setRecords(d.records ?? [])),
      getJson("/api/leaderboard").then(d => d && setLeaders(d.leaderboard ?? [])),
    ]).finally(() => setLoaded(true));
  }, []);

  const byDay = DAYS.map(day => ({ day, total: 0 }));
  records.forEach(r => { byDay[parseDate(r.created_at).getDay()].total++; });
  const busiest = Math.max(...byDay.map(d => d.total));

  const todayCount = now ? records.filter(r => parseDate(r.created_at).toDateString() === now.toDateString()).length : 0;

  const sortedPurposes = [...purposes].sort((a, b) => b.total - a.total);
  const purposeSum = sortedPurposes.reduce((n, p) => n + p.total, 0);
  const v = (n: number) => (loaded ? n.toLocaleString() : "—");

  return (
    <AdminPage
      title="Dashboard"
      subtitle={`Sit-in activity across the CCS laboratories${now ? ` · ${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}` : ""}`}
      actions={<>
        <ButtonLink to="/sitinreports" icon="bi-bar-chart">Reports</ButtonLink>
        <Button variant="primary" icon="bi-plus-lg" onClick={() => setShowModal(true)}>Start a sit-in</Button>
      </>}
    >
      {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <StatCard tone="violet" icon="bi-people" label="Registered students" value={v(totals.num_of_students)} note="All student accounts" />
        <StatCard tone="green" icon="bi-person-workspace" label="In the labs now" value={v(totals.active_sitins)} note="Active sit-ins" />
        <StatCard tone="blue" icon="bi-journal-check" label="Total sit-ins" value={v(totals.total_sitins)} note={sortedPurposes[0] ? `Most common: ${sortedPurposes[0].purpose}` : "All recorded sessions"} />
        <StatCard tone="gold" icon="bi-calendar-day" label="Sit-ins today" value={v(todayCount)} note="Started since midnight" />
      </div>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-[18px]">
        {/* main column */}
        <div className="flex flex-col gap-[18px] min-w-0">
          <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-[18px]">
            <Card>
              <CardHeader title="Busiest days" subtitle="Sit-ins by day of the week" action={<Pill to="/sitinreports">View reports</Pill>} />
              {records.length ? (
                <div className="h-[220px] -ml-4 mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byDay} barSize={22}>
                      <CartesianGrid vertical={false} stroke="#9CA3AF" strokeOpacity={0.2} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8A8799", fontSize: 12 }} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8A8799", fontSize: 12 }} width={40} />
                      <Tooltip
                        cursor={{ fill: "rgba(85,35,181,0.05)" }}
                        contentStyle={{ borderRadius: 8, border: "1px solid #E9E8EF", boxShadow: "0 6px 16px rgba(23,19,43,0.08)", fontSize: 12 }}
                        formatter={(val) => [val, "Sit-ins"]}
                      />
                      <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                        {byDay.map(d => <Cell key={d.day} fill={d.total === busiest && busiest > 0 ? "#5523B5" : "#D5C9F6"} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <Empty icon="bi-bar-chart" title={loaded ? "No sit-ins yet" : "Loading…"} />}
            </Card>

            <Card>
              <CardHeader title="Sit-in purposes" subtitle={`${purposeSum} sessions · ${sortedPurposes.length} purposes`} />
              {sortedPurposes.length ? (
                <ul className="list-none m-0 p-0 mt-4 flex flex-col gap-3.5">
                  {sortedPurposes.slice(0, 5).map(p => {
                    const pct = purposeSum ? Math.round((p.total / purposeSum) * 100) : 0;
                    return (
                      <li key={p.purpose}>
                        <div className="flex justify-between gap-3 text-[0.86rem] mb-1.5">
                          <span className="font-medium truncate">{p.purpose}</span>
                          <span className="text-secondary tabular-nums shrink-0">{p.total} · {pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                          <div className="h-full rounded-full bg-[#5523B5] dark:bg-[#8B6BE0]" style={{ width: `${pct}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : <Empty icon="bi-pie-chart" title={loaded ? "No purposes yet" : "Loading…"} />}
            </Card>
          </div>

          <Card padded={false}>
            <div className="px-[18px] py-4">
              <CardHeader title="Recent sit-ins" subtitle="Latest sessions across all labs" action={<Pill to="/sitinrecords">View all records</Pill>} />
            </div>
            {records.length ? (
              <div className={table.wrap}>
                <table className={`${table.table} min-w-[640px]`}>
                  <thead>
                    <tr className={table.headRow}>
                      {["Student", "Lab · PC", "Purpose", "Date", "Time in", "Status"].map(h => <th key={h} className={table.th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {records.slice(0, 6).map(r => (
                      <tr key={r.sit_in_id} className={table.row}>
                        <td className={table.td}>
                          <span className="block font-medium">{r.first_name} {r.last_name}</span>
                          <span className="block text-[0.78rem] text-secondary tabular-nums">{r.id_num}</span>
                        </td>
                        <td className={`${table.td} whitespace-nowrap`}>{r.lab_room ?? "—"}<span className="text-secondary"> · PC {r.pc_num}</span></td>
                        <td className={`${table.td} text-secondary`}>{r.purpose}</td>
                        <td className={`${table.td} whitespace-nowrap`}>{fmtDate(r.created_at)}</td>
                        <td className={`${table.td} whitespace-nowrap`}>{fmtTime(r.created_at)}</td>
                        <td className={table.td}><Badge tone={r.status === "Active" ? "green" : "gray"} dot>{r.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <Empty icon="bi-journal" title={loaded ? "No sit-ins yet" : "Loading…"} text={loaded ? "Sessions will appear here." : undefined} />}
          </Card>
        </div>

        {/* side column */}
        <div className="flex flex-col gap-[18px] min-w-0">
          <AnnouncementCard />

          <Card>
            <CardHeader title="Top students" subtitle="Most sit-ins" action={<Pill to="/students">View all</Pill>} />
            {leaders.length ? (
              <ul className="list-none m-0 p-0 mt-3 flex flex-col">
                {leaders.slice(0, 5).map((s, i) => (
                  <li key={s.id_num} className="flex items-center gap-3 py-2.5 border-b last:border-0 border-default">
                    <span className="w-6 text-[0.8rem] font-semibold text-secondary tabular-nums">{i + 1}</span>
                    <span className="w-8 h-8 rounded-full bg-[#F3EFFD] dark:bg-[#5523B5]/20 text-[0.74rem] font-bold text-[#5523B5] dark:text-[#C6B4F5] flex items-center justify-center shrink-0">
                      {initialsOf(s.first_name, s.last_name)}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-[0.86rem] font-medium truncate">{s.first_name} {s.last_name}</span>
                      <span className="block text-[0.76rem] text-secondary">{s.course}</span>
                    </span>
                    <span className="text-[0.82rem] font-semibold tabular-nums">{s.sit_in_count}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty icon="bi-trophy" title={loaded ? "No students yet" : "Loading…"} />}
          </Card>
        </div>
      </div>
    </AdminPage>
  );
}

/* compact composer; posts to the same endpoint as the Announcements page */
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

  return (
    <Card>
      <CardHeader title="Post an announcement" subtitle="Shown to every student" action={<Pill to="/admin-announcements">Manage</Pill>} />
      <form onSubmit={post} className="mt-4 flex flex-col gap-2.5">
        <input aria-label="Announcement title" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} className={inputCls} />
        <textarea aria-label="Announcement message" placeholder="Write a message…" value={body} onChange={e => setBody(e.target.value)} rows={3} className={`${textareaCls} !min-h-[88px] resize-none`} />
        {status && (
          <p role="status" className={`m-0 text-[0.8rem] ${status.tone === "ok" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{status.text}</p>
        )}
        <Button type="submit" variant="primary" disabled={posting} className="mt-1 w-full">{posting ? "Posting…" : "Post announcement"}</Button>
      </form>
    </Card>
  );
}
