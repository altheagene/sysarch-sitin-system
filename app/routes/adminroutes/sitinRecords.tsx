import { useEffect, useState } from "react";
import { DotSpark } from "~/components/admin/dots";
import { FilterChip, Metric, change } from "~/components/admin/metric";
import { AdminPage, Badge, Button, Card, Empty, IconAction, Modal, Notice, Pagination, SearchField, SelectField, fmtDate, fmtTime, heading, labName, parseDate, table, usePagination } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Sit-In Records | CCS Sit-In Admin" }];
}

type SitInRecord = {
  sit_in_id: number;
  id_num: string | number;
  first_name: string;
  last_name: string;
  course?: string;
  purpose: string;
  lab_room: string;
  pc_num?: number;
  points_given?: number;
  status: string;
  created_at: string;
  ended_at?: string | null;
  feedback?: string | null;
  sessions?: number;
};

type StatusFilter = "all" | "Active" | "Ended";
type RangeFilter = "all" | "today" | "7" | "30";
const RANGES: { value: RangeFilter; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];
const POINT_OPTIONS = [5, 10, 15, 20, 50];

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const durationMin = (r: SitInRecord, now: Date) =>
  Math.max(0, Math.round(((r.ended_at ? parseDate(r.ended_at) : now).getTime() - parseDate(r.created_at).getTime()) / 60_000));
const fmtDuration = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`);
const initials = (r: SitInRecord) => `${r.first_name?.[0] ?? ""}${r.last_name?.[0] ?? ""}`.toUpperCase();

export default function AllSitInRecords() {
  const [records, setRecords] = useState<SitInRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  const [status, setStatus] = useState<StatusFilter>("all");
  const [range, setRange] = useState<RangeFilter>("all");
  const [lab, setLab] = useState("");
  const [purpose, setPurpose] = useState("");
  const [query, setQuery] = useState("");

  const [viewing, setViewing] = useState<SitInRecord | null>(null);
  const [deleting, setDeleting] = useState<SitInRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    setNow(new Date());
    fetch(`${SERVER}/api/getsitinrecords`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setRecords(Array.isArray(data.records) ? data.records : []))
      .catch(() => setRecords([]))
      .finally(() => setLoaded(true));
  }, []);

  async function givePoints(rec: SitInRecord, points: number) {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${SERVER}/api/students/${rec.id_num}/add-points`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ points, sit_in_id: rec.sit_in_id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!data.success) throw new Error(data.message);
      setRecords(prev => prev.map(r => (r.sit_in_id === rec.sit_in_id ? { ...r, points_given: 1 } : r)));
      setViewing(v => (v && v.sit_in_id === rec.sit_in_id ? { ...v, points_given: 1 } : v));
      setNotice({ tone: "ok", text: `Gave ${points} points to ${rec.first_name} ${rec.last_name}.` });
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't add points." });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`${SERVER}/api/deletesitin/${deleting.sit_in_id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!data.success) throw new Error(data.message);
      setRecords(prev => prev.filter(r => r.sit_in_id !== deleting.sit_in_id));
      setNotice({ tone: "ok", text: `Deleted the ${fmtDate(deleting.created_at)} sit-in for ${deleting.first_name} ${deleting.last_name}.` });
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't delete the record." });
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  /* ───── derived ───── */
  const today = now ? startOfDay(now) : null;
  const daysAgo = (s: string) => (today ? Math.floor((today.getTime() - startOfDay(parseDate(s)).getTime()) / DAY) : -1);

  const last14 = Array(14).fill(0);
  const feedback14 = Array(14).fill(0);
  records.forEach(r => {
    const i = daysAgo(r.created_at);
    if (i >= 0 && i < 14) { last14[13 - i]++; if (r.feedback) feedback14[13 - i]++; }
  });
  const sameMonth = (s: string, offset: number) => {
    if (!now) return false;
    const d = parseDate(s), ref = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
  };
  const thisMonth = records.filter(r => sameMonth(r.created_at, 0)).length;
  const lastMonth = records.filter(r => sameMonth(r.created_at, 1)).length;

  const ended = records.filter(r => r.status === "Ended" && r.ended_at);
  const durations = now ? ended.map(r => durationMin(r, now)) : [];
  const avg = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
  const lengthBuckets = [30, 60, 90, 120, 180, Infinity].map((hi, i, arr) => durations.filter(m => m >= (arr[i - 1] ?? 0) && m < hi).length);
  const withFeedback = records.filter(r => r.feedback).length;

  const labs = [...new Set(records.map(r => r.lab_room).filter(Boolean))].sort();
  const purposes = [...new Set(records.map(r => r.purpose).filter(Boolean))].sort();

  const q = query.trim().toLowerCase();
  const inScope = records.filter(r =>
    (range === "all" || (range === "today" ? daysAgo(r.created_at) === 0 : daysAgo(r.created_at) >= 0 && daysAgo(r.created_at) < Number(range))) &&
    (!lab || r.lab_room === lab) &&
    (!purpose || r.purpose === purpose) &&
    (!q || `${r.first_name} ${r.last_name} ${r.id_num} ${r.course ?? ""}`.toLowerCase().includes(q)),
  );
  const countOf = (s: StatusFilter) => (s === "all" ? inScope.length : inScope.filter(r => r.status === s).length);
  const filtered = inScope.filter(r => status === "all" || r.status === status);
  const pager = usePagination(filtered, 10);
  const filtersOn = status !== "all" || range !== "all" || !!lab || !!purpose || !!q;

  function clearFilters() {
    setStatus("all"); setRange("all"); setLab(""); setPurpose(""); setQuery("");
  }

  // export exactly what's on screen (all pages of the current filter)
  function exportCsv() {
    if (!now) return;
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["ID number", "Name", "Course", "Purpose", "Lab", "PC", "Date", "Time in", "Time out", "Duration (min)", "Status", "Feedback"];
    const rows = filtered.map(r => [
      r.id_num, `${r.first_name} ${r.last_name}`, r.course, r.purpose, labName(r.lab_room), r.pc_num,
      fmtDate(r.created_at), fmtTime(r.created_at), r.ended_at ? fmtTime(r.ended_at) : "", r.ended_at ? durationMin(r, now) : "",
      r.status, r.feedback,
    ]);
    const csv = [head, ...rows].map(row => row.map(cell).join(",")).join("\r\n");
    const href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = `sit-in-records-${now.toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(href);
  }

  const v = (n: number) => (loaded ? n.toLocaleString() : "—");

  return (
    <AdminPage
      title="Sit-In Records"
      subtitle="Every lab session, past and present."
      actions={<Button icon="bi-download" disabled={!filtered.length} onClick={exportCsv}>Export CSV</Button>}
    >
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-journal-check" chip="violet" title="Sit-ins this month"
          value={v(thisMonth)}
          delta={loaded ? change(thisMonth, lastMonth, "vs last month") : null}
          spark={<DotSpark values={last14} color="var(--accent)" label="Sit-ins per day, last 14 days" />}
        />
        <Metric
          icon="bi-stopwatch" chip="gold" title="Average session"
          value={loaded ? (durations.length ? fmtDuration(avg) : "—") : "—"}
          delta={loaded ? <span className="text-tertiary">{durations.length ? `Across ${durations.length} ended ${durations.length === 1 ? "session" : "sessions"}` : "No ended sessions yet"}</span> : null}
          spark={<DotSpark values={lengthBuckets} color="#C4A13A" label="Ended sessions by length: under 30 min up to over 3 hours" />}
        />
        <Metric
          to="/feedbackreports" icon="bi-chat-left-text" chip="green" title="Feedback received"
          value={v(withFeedback)}
          delta={loaded ? <span className="text-tertiary">{records.length ? `${Math.round((withFeedback / records.length) * 100)}% of sit-ins` : "No sit-ins yet"}</span> : null}
          spark={<DotSpark values={feedback14} color="#3F9473" label="Sit-ins with feedback per day, last 14 days" />}
        />
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
          <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>
            Records <span className="ml-1 text-tertiary font-medium">{loaded ? filtered.length.toLocaleString() : ""}</span>
          </h2>
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <SelectField label="Filter by date" value={range} onChange={v => setRange(v as RangeFilter)} className="w-[calc(50%-4px)] sm:w-[140px]">
              {RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </SelectField>
            <SelectField label="Filter by lab" value={lab} onChange={setLab} className="w-[calc(50%-4px)] sm:w-[120px]">
              <option value="">All labs</option>
              {labs.map(l => <option key={l} value={l}>{labName(l)}</option>)}
            </SelectField>
            <SelectField label="Filter by purpose" value={purpose} onChange={setPurpose} className="w-full sm:w-[170px]">
              <option value="">All purposes</option>
              {purposes.map(p => <option key={p} value={p}>{p}</option>)}
            </SelectField>
            <SearchField value={query} onChange={setQuery} placeholder="Search name, ID or course" className="w-full sm:w-[220px]" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-[18px] pb-3.5">
          <div role="tablist" aria-label="Filter by status" className="admin-scroll flex gap-1.5 overflow-x-auto">
            <FilterChip label="All" count={loaded ? countOf("all") : undefined} active={status === "all"} onClick={() => setStatus("all")} />
            <FilterChip label="In lab" count={loaded ? countOf("Active") : undefined} active={status === "Active"} onClick={() => setStatus("Active")} />
            <FilterChip label="Ended" count={loaded ? countOf("Ended") : undefined} active={status === "Ended"} onClick={() => setStatus("Ended")} />
          </div>
          {filtersOn && <Button size="sm" variant="ghost" className="ml-auto" onClick={clearFilters}>Clear filters</Button>}
        </div>

        {pager.rows.length && now ? (
          <div className={table.wrap}>
            <table className={`${table.table} min-w-[760px]`}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Lab · PC", "Purpose", "Date", "Duration", "Status", ""].map((h, i) => <th key={i} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {pager.rows.map(rec => (
                  <tr key={rec.sit_in_id} className={`${table.row} cursor-pointer`} onClick={() => setViewing(rec)}>
                    <td className={table.td}>
                      <span className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-[10.5px] font-bold flex items-center justify-center shrink-0">{initials(rec)}</span>
                        <span className="leading-tight">
                          <span className="block font-semibold whitespace-nowrap">{rec.first_name} {rec.last_name}</span>
                          <span className="block text-[11.5px] text-tertiary tabular-nums">{rec.id_num}{rec.course ? ` · ${rec.course}` : ""}</span>
                        </span>
                      </span>
                    </td>
                    <td className={`${table.td} whitespace-nowrap`}>{labName(rec.lab_room)}{rec.pc_num ? <span className="text-tertiary"> · PC {rec.pc_num}</span> : null}</td>
                    <td className={`${table.td} text-secondary whitespace-nowrap`}>{rec.purpose}</td>
                    <td className={`${table.td} whitespace-nowrap leading-tight tabular-nums`}>
                      <span className="block font-semibold">{fmtDate(rec.created_at)}</span>
                      <span className="block text-[11.5px] text-tertiary">{fmtTime(rec.created_at)}{rec.ended_at ? ` – ${fmtTime(rec.ended_at)}` : " – now"}</span>
                    </td>
                    <td className={`${table.td} whitespace-nowrap tabular-nums`}>{fmtDuration(durationMin(rec, now))}</td>
                    <td className={table.td}>
                      <Badge tone={rec.status === "Active" ? "green" : "gray"} dot>{rec.status === "Active" ? "In lab" : rec.status}</Badge>
                    </td>
                    <td className={`${table.td} text-right whitespace-nowrap`} onClick={e => e.stopPropagation()}>
                      <span className="inline-flex items-center gap-0.5">
                        {rec.feedback && <i className="bi bi-chat-left-text-fill text-[0.8rem] text-[#3F9473] mr-2" title="Has feedback" aria-label="Has feedback" />}
                        {rec.points_given === 1 && <i className="bi bi-star-fill text-[0.8rem] text-[#C4A13A] mr-2" title="Points given" aria-label="Points given" />}
                        <IconAction icon="bi-trash3" tone="danger" label={`Delete the ${fmtDate(rec.created_at)} sit-in for ${rec.first_name} ${rec.last_name}`} onClick={() => setDeleting(rec)} />
                        <i className="bi bi-chevron-right text-[0.75rem] text-tertiary ml-1" aria-hidden />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="border-t border-default">
            <Empty
              icon="bi-archive"
              title={!loaded ? "Loading…" : filtersOn ? "No matching records" : "No sit-in records yet"}
              text={!loaded ? undefined : filtersOn ? "Try different filters, or clear them." : "Sessions appear here once students sit in."}
            />
          </div>
        )}
        {filtered.length > 0 && <Pagination {...pager} />}
      </Card>

      {/* session details */}
      <Modal
        open={!!viewing}
        title="Session details"
        onClose={() => setViewing(null)}
        width="max-w-[480px]"
        footer={<>
          {viewing && <Button variant="ghost" icon="bi-trash3" className="mr-auto !text-[#B4443A]" onClick={() => { setDeleting(viewing); setViewing(null); }}>Delete</Button>}
          <Button onClick={() => setViewing(null)}>Close</Button>
        </>}
      >
        {viewing && now && (
          <div className="flex flex-col gap-4 text-[13px]">
            <div className="flex items-center gap-3 rounded-lg border border-default p-3">
              <span className="w-9 h-9 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-xs font-bold flex items-center justify-center shrink-0">{initials(viewing)}</span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block font-bold truncate">{viewing.first_name} {viewing.last_name}</span>
                <span className="block mt-0.5 text-[11.5px] text-tertiary">{viewing.id_num}{viewing.course ? ` · ${viewing.course}` : ""}</span>
              </span>
              <Badge tone={viewing.status === "Active" ? "green" : "gray"} dot>{viewing.status === "Active" ? "In lab" : viewing.status}</Badge>
            </div>

            <dl className="m-0 grid grid-cols-3 gap-x-4 gap-y-3">
              {[
                ["Lab", labName(viewing.lab_room)],
                ["PC", viewing.pc_num ? `PC ${viewing.pc_num}` : "—"],
                ["Purpose", viewing.purpose],
                ["Date", fmtDate(viewing.created_at)],
                ["Time", `${fmtTime(viewing.created_at)} – ${viewing.ended_at ? fmtTime(viewing.ended_at) : "now"}`],
                ["Duration", fmtDuration(durationMin(viewing, now))],
              ].map(([k, val]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.05em] text-tertiary">{k}</dt>
                  <dd className="m-0 mt-0.5 font-semibold">{val}</dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-tertiary">Feedback</p>
              {viewing.feedback
                ? <p className="m-0 rounded-lg bg-[var(--surface)] p-3 leading-relaxed">{viewing.feedback}</p>
                : <p className="m-0 text-tertiary">{viewing.status === "Active" ? "Students can leave feedback after the session ends." : "No feedback left for this session."}</p>}
            </div>

            <div>
              <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-tertiary">Reward points</p>
              {viewing.points_given === 1 ? (
                <p className="m-0 flex items-center gap-1.5 text-secondary"><i className="bi bi-star-fill text-[#C4A13A]" />Points were already given for this sit-in.</p>
              ) : (
                <>
                  <div className="grid grid-cols-5 gap-2">
                    {POINT_OPTIONS.map(p => (
                      <Button key={p} variant="soft" size="sm" disabled={busy} onClick={() => givePoints(viewing, p)} className="!px-0 tabular-nums">+{p}</Button>
                    ))}
                  </div>
                  <p className="m-0 mt-1.5 text-[11.5px] text-tertiary">Points can be given once per sit-in.</p>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* delete */}
      <Modal
        open={!!deleting}
        title="Delete this record?"
        subtitle={deleting ? `The ${fmtDate(deleting.created_at)} sit-in for ${deleting.first_name} ${deleting.last_name} will be removed. This can't be undone.` : undefined}
        onClose={() => !busy && setDeleting(null)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" disabled={busy} onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-trash" disabled={busy} onClick={handleDelete}>{busy ? "Deleting…" : "Delete record"}</Button>
        </>}
      />
    </AdminPage>
  );
}
