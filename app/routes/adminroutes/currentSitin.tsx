import { useEffect, useState } from "react";
import SearchModal from "~/components/searchModal";
import { DotGrid, DotSpark } from "~/components/admin/dots";
import { FilterChip, Metric } from "~/components/admin/metric";
import { AdminPage, Badge, Button, Card, Empty, IconAction, Modal, Notice, SearchField, fmtTime, heading, labName, parseDate, table } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Current Sit-In | CCS Sit-In Admin" }];
}

type SitIn = {
  sit_in_id: number;
  id_num: string | number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  purpose: string;
  lab_room: string;
  remaining_sessions: number;
  status: string;
  created_at: string;
  course?: string;
  level?: number | string;
};
type RecordRow = { sit_in_id: number; pc_num: number | string; created_at: string };
type Lab = { lab_id: number; lab_room: string };
type PC = { pc_id: number; pc_num: number; status: string };

const LONG_MIN = 180; // sessions past three hours get flagged
const PC_COLORS = { inUse: "var(--accent)", out: "#C4A13A" };

const minutesSince = (s: string, now: Date) => Math.max(0, Math.floor((now.getTime() - parseDate(s).getTime()) / 60_000));
const fmtDuration = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`);

export default function CurrentSitIn() {
  const [showModal, setShowModal] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reload, setReload] = useState(0);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  const [sitIns, setSitIns] = useState<SitIn[]>([]);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [labs, setLabs] = useState<(Lab & { pcs: PC[] })[]>([]);

  const [lab, setLab] = useState("all");
  const [query, setQuery] = useState("");
  const [confirm, setConfirm] = useState<SitIn | null>(null);
  const [ending, setEnding] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  // ticking clock for durations; set after mount so server and browser render the same
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const getJson = (path: string) =>
      fetch(`${SERVER}${path}`, { credentials: "include" }).then(res => (res.ok ? res.json() : null)).catch(() => null);

    Promise.all([
      getJson("/api/getsitins").then(d => d && setSitIns(d.sit_ins ?? [])),
      // the active list has no PC numbers, so they are matched from the records list
      getJson("/api/getsitinrecords").then(d => d && setRecords(d.records ?? [])),
      getJson("/api/laboratories").then(async (d: Lab[] | null) => {
        if (!Array.isArray(d)) return;
        setLabs(await Promise.all(d.map(async l => ({ ...l, pcs: ((await getJson(`/api/pcs/${l.lab_id}`))?.pcs ?? []) as PC[] }))));
      }),
    ]).finally(() => {
      setLoaded(true);
      setUpdatedAt(new Date());
      setNow(new Date());
    });
  }, [reload]);

  const refresh = () => setReload(n => n + 1);

  async function endSitIn() {
    if (!confirm) return;
    const s = confirm;
    setEnding(true);
    setNotice(null);
    try {
      const res = await fetch(`${SERVER}/api/endsitin/${s.sit_in_id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_num: s.id_num }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setNotice({ tone: "ok", text: `Ended the sit-in for ${s.first_name} ${s.last_name}.` });
      setConfirm(null);
      refresh();
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't end the sit-in." });
      setConfirm(null);
    } finally {
      setEnding(false);
    }
  }

  /* ───── derived ───── */
  const pcOf = new Map(records.map(r => [r.sit_in_id, r.pc_num]));
  const mins = (s: SitIn) => (now ? minutesSince(s.created_at, now) : 0);

  const todayStr = now?.toDateString();
  const startedToday = records.filter(r => parseDate(r.created_at).toDateString() === todayStr);
  const byHour = Array.from({ length: 12 }, (_, i) => startedToday.filter(r => parseDate(r.created_at).getHours() === 7 + i).length);

  const inUse = new Map(sitIns.map(s => [`${s.lab_room}#${pcOf.get(s.sit_in_id)}`, s]));
  const pcState = (l: Lab, pc: PC) => (inUse.has(`${l.lab_room}#${pc.pc_num}`) ? "inUse" : pc.status === "available" ? "free" : "out");
  const allPcs = labs.flatMap(l => l.pcs.map(pc => pcState(l, pc)));
  const freePcs = allPcs.filter(s => s === "free").length;
  const usedPcs = allPcs.filter(s => s === "inUse").length;

  const longest = [...sitIns].sort((a, b) => mins(b) - mins(a))[0];
  const buckets = [30, 60, 90, 120, 180, Infinity];
  const byLength = buckets.map((hi, i) => sitIns.filter(s => mins(s) >= (buckets[i - 1] ?? 0) && mins(s) < hi).length);

  const countIn = (room: string) => sitIns.filter(s => s.lab_room === room).length;
  const q = query.trim().toLowerCase();
  const shown = sitIns
    .filter(s => lab === "all" || s.lab_room === lab)
    .filter(s => !q || `${s.first_name} ${s.last_name} ${s.id_num} ${s.purpose}`.toLowerCase().includes(q))
    .sort((a, b) => mins(b) - mins(a));
  const selectedLab = labs.find(l => l.lab_room === lab);

  const v = (n: number) => (loaded ? n.toLocaleString() : "—");
  const ago = updatedAt && now ? Math.floor((now.getTime() - updatedAt.getTime()) / 60_000) : null;

  return (
    <AdminPage
      title="Current Sit-In"
      subtitle={ago === null ? "Loading who's in the labs…" : `Students in a lab right now · ${ago < 1 ? "updated just now" : `updated ${ago} min ago`}`}
      actions={<>
        <IconAction icon="bi-arrow-clockwise" label="Refresh" onClick={refresh} />
        <Button variant="primary" icon="bi-plus-lg" onClick={() => setShowModal(true)}>Start a sit-in</Button>
      </>}
    >
      {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} onCreated={refresh} />}

      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-person-workspace" chip="green" title="In the labs now"
          value={v(sitIns.length)}
          delta={loaded ? <span className="text-tertiary">{startedToday.length} started today</span> : null}
          spark={<DotSpark values={byHour} color="#3F9473" label="Sit-ins started today by hour, 7 AM to 6 PM" />}
        />
        <Metric
          to="/labmanagement" icon="bi-pc-display" chip="violet" title="PCs free"
          value={v(freePcs)}
          delta={loaded && allPcs.length ? <span className="text-tertiary">{usedPcs} of {allPcs.length} in use</span> : null}
          spark={<DotSpark values={labs.map(l => l.pcs.filter(pc => pcState(l, pc) === "inUse").length)} color="var(--accent)" label="PCs in use per lab" />}
        />
        <Metric
          icon="bi-hourglass-split" chip="gold" title="Longest session"
          value={loaded ? (longest ? fmtDuration(mins(longest)) : "—") : "—"}
          delta={loaded ? <span className="text-tertiary">{longest ? `${longest.first_name} ${longest.last_name} · ${labName(longest.lab_room)}` : "No one is in"}</span> : null}
          spark={<DotSpark values={byLength} color="#C4A13A" label="Active sessions by length: under 30 min up to over 3 hours" />}
        />
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-3.5 items-start">
        {/* ───── active sessions ───── */}
        <Card padded={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>
              Active sessions <span className="ml-1 text-tertiary font-medium">{loaded ? shown.length : ""}</span>
            </h2>
            <SearchField value={query} onChange={setQuery} placeholder="Search name, ID or purpose" className="w-full sm:w-[260px]" />
          </div>

          <div role="tablist" aria-label="Filter by lab" className="admin-scroll flex gap-1.5 overflow-x-auto px-[18px] pb-3.5">
            <FilterChip label="All labs" count={sitIns.length} active={lab === "all"} onClick={() => setLab("all")} />
            {labs.map(l => (
              <FilterChip key={l.lab_id} label={labName(l.lab_room)} count={countIn(l.lab_room)} active={lab === l.lab_room} onClick={() => setLab(l.lab_room)} />
            ))}
          </div>

          {shown.length ? (
            <div className={table.wrap}>
              <table className={`${table.table} min-w-[660px]`}>
                <thead>
                  <tr className={table.headRow}>
                    {["Student", "Lab · PC", "Purpose", "In for", "Sessions", ""].map((h, i) => <th key={i} className={table.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {shown.map(s => {
                    const m = mins(s);
                    const pc = pcOf.get(s.sit_in_id);
                    return (
                      <tr key={s.sit_in_id} className={table.row}>
                        <td className={table.td}>
                          <span className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                              {`${s.first_name?.[0] ?? ""}${s.last_name?.[0] ?? ""}`.toUpperCase()}
                            </span>
                            <span className="leading-tight">
                              <span className="block font-semibold whitespace-nowrap">{s.first_name} {s.last_name}</span>
                              <span className="block text-[11.5px] text-tertiary tabular-nums">{s.id_num}{s.course ? ` · ${s.course}` : ""}</span>
                            </span>
                          </span>
                        </td>
                        <td className={`${table.td} whitespace-nowrap`}>{labName(s.lab_room)}{pc ? <span className="text-tertiary"> · PC {pc}</span> : null}</td>
                        <td className={`${table.td} text-secondary whitespace-nowrap`}>{s.purpose}</td>
                        <td className={`${table.td} whitespace-nowrap tabular-nums leading-tight`}>
                          {m >= LONG_MIN
                            ? <span className="flex items-center gap-1 font-semibold text-[var(--goldInk)]" title="In the lab for over 3 hours"><i className="bi bi-clock-history text-[0.75rem]" />{fmtDuration(m)}</span>
                            : <span className="block font-semibold">{fmtDuration(m)}</span>}
                          <span className="block text-[11.5px] text-tertiary">since {fmtTime(s.created_at)}</span>
                        </td>
                        <td className={table.td}>
                          <Badge tone={s.remaining_sessions > 5 ? "gray" : s.remaining_sessions > 0 ? "amber" : "red"}>{s.remaining_sessions} left</Badge>
                        </td>
                        <td className={`${table.td} text-right`}>
                          <Button size="sm" variant="secondary" icon="bi-box-arrow-right" onClick={() => setConfirm(s)} aria-label={`End sit-in for ${s.first_name} ${s.last_name}`}>End</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border-t border-default">
              <Empty
                icon="bi-door-open"
                title={!loaded ? "Loading…" : q || lab !== "all" ? "No matching sit-ins" : "No one is in the labs"}
                text={!loaded ? undefined : q || lab !== "all" ? "Try another lab or search." : "Start a sit-in when a student arrives."}
              />
            </div>
          )}
        </Card>

        {/* ───── lab map ───── */}
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{selectedLab ? labName(selectedLab.lab_room) : "Lab map"}</h2>
              <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">{selectedLab ? "Hover a PC to see who's on it" : "Pick a lab to see its PCs"}</p>
            </div>
            {selectedLab && <Button size="sm" variant="ghost" onClick={() => setLab("all")}>All labs</Button>}
          </div>
          <ul className="list-none m-0 p-0 mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] font-medium text-secondary">
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: PC_COLORS.inUse }} />In use</li>
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#E7E5EE] dark:bg-white/[0.12]" />Free</li>
            <li className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: PC_COLORS.out }} />Out of service</li>
          </ul>

          {!labs.length ? <Empty icon="bi-pc-display" title={loaded ? "No labs set up" : "Loading…"} /> : selectedLab ? (
            <div className="grid grid-cols-10 gap-1 mt-4">
              {[...selectedLab.pcs].sort((a, b) => a.pc_num - b.pc_num).map(pc => {
                const st = pcState(selectedLab, pc);
                const who = inUse.get(`${selectedLab.lab_room}#${pc.pc_num}`);
                return (
                  <span
                    key={pc.pc_id}
                    title={`PC ${pc.pc_num}: ${who ? `${who.first_name} ${who.last_name}` : st === "free" ? "free" : pc.status}`}
                    className={`aspect-square rounded-[5px] flex items-center justify-center text-[9.5px] font-semibold tabular-nums ${
                      st === "inUse" ? "bg-[var(--accent)] text-white dark:text-[#17132B]"
                        : st === "out" ? "bg-[var(--goldPale)] text-[var(--goldInk)]"
                        : "bg-[var(--surface)] text-tertiary"
                    }`}
                  >
                    {pc.pc_num}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 mt-4">
              {labs.map(l => {
                const used = l.pcs.filter(pc => pcState(l, pc) === "inUse").length;
                return (
                  <button
                    key={l.lab_id}
                    type="button"
                    onClick={() => setLab(l.lab_room)}
                    className="min-w-0 text-left p-1.5 -m-1.5 rounded-lg !bg-transparent border-0 hover:!bg-[var(--surface)] hover:!scale-100 transition-colors"
                  >
                    <span className="mb-1.5 flex justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-primary">{labName(l.lab_room)}</span>
                      <span className="text-tertiary tabular-nums">{used}/{l.pcs.length}</span>
                    </span>
                    <DotGrid
                      label={`${labName(l.lab_room)}: ${used} of ${l.pcs.length} PCs in use`}
                      dots={[...l.pcs].sort((a, b) => a.pc_num - b.pc_num).map(pc => {
                        const st = pcState(l, pc);
                        return { key: pc.pc_id, color: st === "free" ? undefined : PC_COLORS[st], title: `PC ${pc.pc_num}` };
                      })}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={!!confirm}
        title="End this sit-in?"
        onClose={() => !ending && setConfirm(null)}
        width="max-w-[420px]"
        footer={<>
          <Button variant="ghost" disabled={ending} onClick={() => setConfirm(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-box-arrow-right" disabled={ending} onClick={endSitIn}>{ending ? "Ending…" : "End sit-in"}</Button>
        </>}
      >
        {confirm && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="flex items-center gap-3 rounded-lg border border-default p-3">
              <span className="w-9 h-9 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-xs font-bold flex items-center justify-center shrink-0">
                {`${confirm.first_name?.[0] ?? ""}${confirm.last_name?.[0] ?? ""}`.toUpperCase()}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block font-bold truncate">{confirm.first_name} {confirm.last_name}</span>
                <span className="block mt-0.5 text-[11.5px] text-tertiary">
                  {labName(confirm.lab_room)}{pcOf.get(confirm.sit_in_id) ? ` · PC ${pcOf.get(confirm.sit_in_id)}` : ""} · in for {fmtDuration(mins(confirm))}
                </span>
              </span>
            </div>
            <p className="m-0 text-secondary">
              This uses one of their sessions: <strong className="text-primary">{confirm.remaining_sessions} → {Math.max(0, confirm.remaining_sessions - 1)} left</strong>.
            </p>
          </div>
        )}
      </Modal>
    </AdminPage>
  );
}
