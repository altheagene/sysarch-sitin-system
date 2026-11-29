import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import SearchModal from "~/components/searchModal";
import { DotGrid, DotSpark, DotStack, type StackColumn } from "~/components/admin/dots";
import { CornerLink, Figure, Metric, change } from "~/components/admin/metric";
import { AdminPage, Badge, Button, Card, Empty, IconAction, Notice, SearchField, fmtDate, fmtTime, heading, labName, parseDate, table } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Dashboard | CCS Sit-In Admin" }];
}

type Totals = { num_of_students: number; active_sitins: number; total_sitins: number };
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
type Reservation = { reservation_id: number; reservation_date?: string };
type Lab = { lab_id: number; lab_room: string };
type PC = { pc_id: number; pc_num: number; status: string };

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/* muted series colours; the first follows the theme accent */
const SERIES = ["var(--accent)", "#C4A13A", "#3F9473", "#5F7FAE"];
const OTHER = "#A9A5B6";
const PC_COLORS = { inUse: "var(--accent)", out: "#C4A13A" };

export default function AdminDashboard() {
  const [showModal, setShowModal] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reload, setReload] = useState(0);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  const [name, setName] = useState("");
  const [totals, setTotals] = useState<Totals>({ num_of_students: 0, active_sitins: 0, total_sitins: 0 });
  const [records, setRecords] = useState<SitInRecord[]>([]);
  const [pending, setPending] = useState<Reservation[]>([]);
  const [labs, setLabs] = useState<(Lab & { pcs: PC[] })[]>([]);

  const [range, setRange] = useState<14 | 30>(14);
  const [query, setQuery] = useState("");
  const [ending, setEnding] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  // the clock only drives "updated x min ago"; set after mount so server and browser render the same
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch(`${SERVER}/getaccinfo`, { method: "POST", credentials: "include" })
      .then(res => (res.ok ? res.json() : null))
      .then(d => d?.first_name && setName(d.first_name))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const getJson = (path: string) =>
      fetch(`${SERVER}${path}`, { credentials: "include" }).then(res => (res.ok ? res.json() : null)).catch(() => null);

    Promise.all([
      getJson("/api/sitin-purpose-stats").then(d => d && setTotals(t => ({ ...t, ...d.totals }))),
      getJson("/api/getsitinrecords").then(d => d && setRecords(d.records ?? [])),
      getJson("/api/admin/reservations?status=pending").then(d => d && setPending(d.reservations ?? [])),
      getJson("/api/laboratories").then(async (d: Lab[] | null) => {
        if (!Array.isArray(d)) return;
        const withPcs = await Promise.all(d.map(async l => ({ ...l, pcs: ((await getJson(`/api/pcs/${l.lab_id}`))?.pcs ?? []) as PC[] })));
        setLabs(withPcs);
      }),
    ]).finally(() => {
      setLoaded(true);
      setUpdatedAt(new Date());
      setNow(new Date());
    });
  }, [reload]);

  const refresh = () => setReload(n => n + 1);

  async function endSitIn(r: SitInRecord) {
    setEnding(r.sit_in_id);
    setNotice(null);
    try {
      const res = await fetch(`${SERVER}/api/endsitin/${r.sit_in_id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_num: r.id_num }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setNotice({ tone: "ok", text: `Ended the sit-in for ${r.first_name} ${r.last_name}.` });
      refresh();
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't end the sit-in." });
    } finally {
      setEnding(null);
    }
  }

  /* ───── derived numbers (all from the fetched records) ───── */
  const today = now ? startOfDay(now) : null;
  const dayIndex = (s: string) => (today ? Math.floor((today.getTime() - startOfDay(parseDate(s)).getTime()) / DAY) : -1);

  // sit-ins per day for the last `n` days, oldest first
  const perDay = (n: number) => {
    const out = Array(n).fill(0);
    records.forEach(r => { const i = dayIndex(r.created_at); if (i >= 0 && i < n) out[n - 1 - i]++; });
    return out;
  };
  const last14 = perDay(14);
  const thisWeek = last14.slice(7).reduce((a, b) => a + b, 0);
  const lastWeek = last14.slice(0, 7).reduce((a, b) => a + b, 0);

  const active = records.filter(r => r.status === "Active");
  const startedToday = records.filter(r => dayIndex(r.created_at) === 0);
  const byHour = Array.from({ length: 12 }, (_, i) => startedToday.filter(r => parseDate(r.created_at).getHours() === 7 + i).length);

  const pendingByDay = Array(14).fill(0);
  pending.forEach(p => {
    if (!p.reservation_date || !today) return;
    const i = Math.floor((startOfDay(new Date(`${p.reservation_date}T00:00:00`)).getTime() - today.getTime()) / DAY);
    if (i >= 0 && i < 14) pendingByDay[i]++;
  });
  const nextPending = pending.map(p => p.reservation_date).filter(Boolean).sort()[0];

  /* activity chart: purposes stacked per day */
  const purposeRank = useMemo(() => {
    const count: Record<string, number> = {};
    records.forEach(r => { count[r.purpose || "Other"] = (count[r.purpose || "Other"] ?? 0) + 1; });
    return Object.entries(count).sort((a, b) => b[1] - a[1]).map(([p]) => p);
  }, [records]);
  const shown = purposeRank.slice(0, SERIES.length);
  const seriesOf = (p: string) => (shown.includes(p) ? p : "Other");
  const colors: Record<string, string> = { Other: OTHER };
  shown.forEach((p, i) => (colors[p] = SERIES[i]));
  const legend = [...shown, ...(purposeRank.length > shown.length ? ["Other"] : [])];

  const columns: StackColumn[] = today
    ? Array.from({ length: range }, (_, k) => {
        const i = range - 1 - k;
        const day = new Date(today.getTime() - i * DAY);
        const rows = records.filter(r => dayIndex(r.created_at) === i);
        const segs = legend.map(key => ({ key, value: rows.filter(r => seriesOf(r.purpose || "Other") === key).length }));
        const label = day.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return { key: String(i), label, title: `${label}: ${rows.length} ${rows.length === 1 ? "sit-in" : "sit-ins"}`, segments: segs, strong: i === 0 };
      })
    : [];
  const inRange = perDay(range).reduce((a, b) => a + b, 0);
  const prevRange = perDay(range * 2).slice(0, range).reduce((a, b) => a + b, 0);

  /* lab map: PCs coloured by live use (active sit-ins) or out-of-service status */
  const inUse = new Set(active.map(r => `${r.lab_room}#${r.pc_num}`));
  const pcState = (lab: Lab, pc: PC) =>
    inUse.has(`${lab.lab_room}#${pc.pc_num}`) ? "inUse" : pc.status === "available" ? "free" : "out";
  const pcCounts = { inUse: 0, free: 0, out: 0 };
  labs.forEach(l => l.pcs.forEach(pc => pcCounts[pcState(l, pc)]++));
  const pcTotal = pcCounts.inUse + pcCounts.free + pcCounts.out;

  /* recent table */
  const q = query.trim().toLowerCase();
  const recent = records
    .filter(r => !q || `${r.first_name} ${r.last_name} ${r.id_num} ${r.purpose} ${labName(r.lab_room)}`.toLowerCase().includes(q))
    .slice(0, 8);

  const v = (n: number) => (loaded ? n.toLocaleString() : "—");
  const ago = updatedAt && now ? Math.floor((now.getTime() - updatedAt.getTime()) / 60_000) : null;

  return (
    <AdminPage
      title={name ? `Welcome back, ${name}` : "Welcome back"}
      subtitle={ago === null ? "Loading the latest activity…" : ago < 1 ? "Updated just now" : `Updated ${ago} min ago`}
      actions={<>
        <IconAction icon="bi-arrow-clockwise" label="Refresh" onClick={refresh} />
        {now && (
          <span className="inline-flex items-center gap-2 h-[34px] px-3 rounded-lg border border-default bg-card text-[12.5px] font-semibold text-secondary">
            <i className="bi bi-calendar3 text-[0.8rem]" />
            {now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </span>
        )}
        <Button variant="primary" icon="bi-plus-lg" onClick={() => setShowModal(true)}>Start a sit-in</Button>
      </>}
    >
      {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} onCreated={refresh} />}

      {/* ───── metric cards ───── */}
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          to="/sitinrecords" icon="bi-journal-check" chip="violet" title="Sit-ins this week"
          value={v(thisWeek)} delta={loaded ? change(thisWeek, lastWeek, "vs last week") : null}
          spark={<DotSpark values={last14} color="var(--accent)" label="Sit-ins per day, last 14 days" />}
        />
        <Metric
          to="/sitin" icon="bi-person-workspace" chip="green" title="In the labs now"
          value={v(active.length)} delta={loaded ? <span className="text-tertiary">{startedToday.length} started today</span> : null}
          spark={<DotSpark values={byHour} color="#3F9473" label="Sit-ins started today by hour, 7 AM to 6 PM" />}
        />
        <Metric
          to="/reservations" icon="bi-calendar-check" chip="gold" title="Pending reservations"
          value={v(pending.length)}
          delta={loaded ? <span className="text-tertiary">{nextPending ? `Next on ${fmtDate(nextPending)}` : "Nothing to review"}</span> : null}
          spark={<DotSpark values={pendingByDay} color="#C4A13A" label="Pending reservations by date, next 14 days" />}
        />
      </div>

      {/* ───── activity + labs ───── */}
      <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-3.5">
        <Card className="flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Sit-in activity</h2>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-md bg-[var(--goldPale)] text-[11.5px] font-semibold text-[var(--goldInk)]">
                {v(totals.total_sitins)} all time
              </span>
              <RangeToggle value={range} onChange={setRange} />
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 mt-4 mb-6">
            <div className="flex items-baseline gap-3">
              <p className={`${heading} m-0 text-[34px] font-semibold leading-none tabular-nums text-primary`}>{v(inRange)}</p>
              {loaded && <span className="text-[12px]">{change(inRange, prevRange, `vs previous ${range} days`)}</span>}
            </div>
            <ul className="list-none m-0 p-0 flex flex-wrap gap-x-4 gap-y-1.5">
              {legend.map(p => (
                <li key={p} className="flex items-center gap-1.5 text-[12px] font-medium text-secondary">
                  <span className="w-2 h-2 rounded-full" style={{ background: colors[p] }} />{p}
                </li>
              ))}
            </ul>
          </div>

          {records.length || !loaded ? (
            <div className="mt-auto">
            <DotStack
              columns={columns}
              colors={colors}
              width={range === 14 ? 3 : 2}
              rows={13}
              minRows={13}
              label={`Sit-ins per day over the last ${range} days, by purpose`}
              axis={columns.length > 0 && (
                <div className="flex justify-between mt-2 text-[11.5px] text-tertiary tabular-nums">
                  <span>{columns[0].label}</span>
                  <span>{columns[Math.floor(columns.length / 2)].label}</span>
                  <span className="font-bold text-primary">Today</span>
                </div>
              )}
            />
            </div>
          ) : <Empty icon="bi-bar-chart" title="No sit-ins yet" text="Activity will show up here once students start sitting in." />}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Lab occupancy</h2>
            <CornerLink to="/labmanagement" label="Open Laboratories" />
          </div>
          <ul className="list-none m-0 p-0 mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] font-medium text-secondary">
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: PC_COLORS.inUse }} />In use</li>
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#E7E5EE] dark:bg-white/[0.12]" />Free</li>
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: PC_COLORS.out }} />Out of service</li>
          </ul>

          {labs.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-x-4 gap-y-4 mt-4">
              {labs.map(l => {
                const used = l.pcs.filter(pc => pcState(l, pc) === "inUse").length;
                return (
                  <div key={l.lab_id} className="min-w-0">
                    <p className="m-0 mb-1.5 flex justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-primary">{labName(l.lab_room)}</span>
                      <span className="text-tertiary tabular-nums">{used}/{l.pcs.length}</span>
                    </p>
                    <DotGrid
                      label={`${labName(l.lab_room)}: ${used} of ${l.pcs.length} PCs in use`}
                      dots={[...l.pcs].sort((a, b) => a.pc_num - b.pc_num).map(pc => {
                        const s = pcState(l, pc);
                        return { key: pc.pc_id, color: s === "free" ? undefined : PC_COLORS[s], title: `PC ${pc.pc_num}: ${s === "inUse" ? "in use" : s === "free" ? "free" : pc.status}` };
                      })}
                    />
                  </div>
                );
              })}
            </div>
          ) : <Empty icon="bi-pc-display" title={loaded ? "No labs set up" : "Loading…"} />}

          <div className="grid grid-cols-3 mt-5 pt-4 border-t border-default">
            <Figure value={v(pcCounts.free)} label="PCs free" />
            <Figure value={loaded && pcTotal ? `${Math.round((pcCounts.inUse / pcTotal) * 100)}%` : "—"} label="In use" divided />
            <Figure value={v(totals.num_of_students)} label="Students" divided />
          </div>
        </Card>
      </div>

      {/* ───── recent sit-ins ───── */}
      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-4">
          <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Recent sit-ins</h2>
          <div className="flex items-center gap-2">
            <SearchField value={query} onChange={setQuery} placeholder="Search" className="w-[200px]" />
            <Link to="/sitinrecords" className="inline-flex items-center h-[34px] px-3 rounded-lg border border-default bg-card text-[12.5px] font-semibold text-secondary no-underline hover:text-primary hover:bg-[var(--surface)]">View all</Link>
          </div>
        </div>
        {notice && <div className="px-[18px] pb-3"><Notice tone={notice.tone}>{notice.text}</Notice></div>}
        {recent.length ? (
          <div className={table.wrap}>
            <table className={`${table.table} min-w-[720px]`}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Lab · PC", "Purpose", "Date", "Time in", "Status", ""].map((h, i) => <th key={i} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {recent.map(r => (
                  <tr key={r.sit_in_id} className={table.row}>
                    <td className={table.td}>
                      <span className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {`${r.first_name?.[0] ?? ""}${r.last_name?.[0] ?? ""}`.toUpperCase()}
                        </span>
                        <span className="leading-tight">
                          <span className="block font-semibold">{r.first_name} {r.last_name}</span>
                          <span className="block text-[11.5px] text-tertiary tabular-nums">{r.id_num}</span>
                        </span>
                      </span>
                    </td>
                    <td className={`${table.td} whitespace-nowrap`}>{labName(r.lab_room)}<span className="text-tertiary"> · PC {r.pc_num}</span></td>
                    <td className={`${table.td} text-secondary`}>{r.purpose}</td>
                    <td className={`${table.td} whitespace-nowrap tabular-nums`}>{fmtDate(r.created_at)}</td>
                    <td className={`${table.td} whitespace-nowrap tabular-nums`}>{fmtTime(r.created_at)}</td>
                    <td className={table.td}><Badge tone={r.status === "Active" ? "green" : "gray"} dot>{r.status === "Active" ? "In lab" : r.status}</Badge></td>
                    <td className={`${table.td} text-right`}>
                      {r.status === "Active" && (
                        <Button size="sm" variant="secondary" disabled={ending === r.sit_in_id} onClick={() => endSitIn(r)}>
                          {ending === r.sit_in_id ? "Ending…" : "End"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="border-t border-default">
            <Empty icon="bi-journal" title={!loaded ? "Loading…" : q ? "No matches" : "No sit-ins yet"} text={loaded && !q ? "Sessions will appear here." : undefined} />
          </div>
        )}
      </Card>
    </AdminPage>
  );
}

/* ───────────── pieces ───────────── */

function RangeToggle({ value, onChange }: { value: 14 | 30; onChange: (v: 14 | 30) => void }) {
  return (
    <div role="group" aria-label="Range" className="inline-flex h-[30px] p-0.5 rounded-md border border-default bg-[var(--surface)]">
      {([14, 30] as const).map(n => (
        <button
          key={n}
          type="button"
          aria-pressed={value === n}
          onClick={() => onChange(n)}
          className={`px-2.5 rounded-[5px] border-0 text-[11.5px] font-semibold hover:!scale-100 transition-colors ${
            value === n ? "!bg-card !text-primary shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "!bg-transparent !text-tertiary hover:!text-primary"
          }`}
        >
          {n} days
        </button>
      ))}
    </div>
  );
}
