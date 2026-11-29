import { useEffect, useState } from "react";
import { DotSpark } from "~/components/admin/dots";
import { FilterChip, Metric, change } from "~/components/admin/metric";
import { AdminPage, Badge, Button, Card, Empty, IconAction, Notice, Pagination, SearchField, SelectField, fmtDate, heading, labName, parseDate, statusTone, table, usePagination } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Reservations | CCS Sit-In Admin" }];
}

type Reservation = {
  reservation_id: number;
  student_name?: string;
  id_num?: string | number;
  account_id: number;
  lab_id: number;
  pc_id: number;
  lab_room?: string;
  pc_num: number;
  reservation_date?: string;
  time_slot: string;
  reason: string;
  status: string;
  created_at: string | null; // older rows have no timestamp
};
type Lab = { lab_id: number; lab_room: string };
type Status = "pending" | "approved" | "completed" | "rejected" | "cancelled" | "all";

const STATUSES: { value: Status; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

const DAY = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// reservation dates are plain calendar days, so read them as local dates
const localDay = (s?: string) => (s ? new Date(`${s.slice(0, 10)}T00:00:00`) : null);
const fmtDay = (s?: string) => localDay(s)?.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) ?? "No date";
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();

/* "12:00-14:00" → "12:00 PM – 2:00 PM"; anything else is shown as stored */
function fmtSlot(slot?: string) {
  const m = slot?.match(/^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/);
  if (!m) return slot ?? "";
  const t = (h: string, mm: string) => { const n = Number(h); return `${n % 12 || 12}:${mm} ${n < 12 ? "AM" : "PM"}`; };
  return `${t(m[1], m[2])} – ${t(m[3], m[4])}`;
}

function ago(s: string, now: Date) {
  const d = Math.floor((startOfDay(now).getTime() - startOfDay(parseDate(s)).getTime()) / DAY);
  return d <= 0 ? "Today" : d === 1 ? "Yesterday" : `${d} days ago`;
}

export default function AdminReservations() {
  const [all, setAll] = useState<Reservation[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reload, setReload] = useState(0);
  const [now, setNow] = useState<Date | null>(null);

  const [status, setStatus] = useState<Status>("pending");
  const [lab, setLab] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => { setNow(new Date()); }, [reload]);

  useEffect(() => {
    fetch(`${SERVER}/api/laboratories`)
      .then(res => res.json())
      .then(d => setLabs(Array.isArray(d) ? d : []))
      .catch(() => setLabs([]));
  }, []);

  // everything is fetched once and filtered here, so the counts on every status stay visible
  async function load() {
    try {
      const res = await fetch(`${SERVER}/api/admin/reservations`, { credentials: "include" });
      const data = await res.json();
      const rows: Reservation[] = data.success ? data.reservations : [];
      setAll(rows);
      // open on Pending only when there is something to review
      if (!loaded && !rows.some(r => r.status === "pending")) setStatus("all");
      return rows;
    } catch {
      setAll([]);
      return [];
    } finally {
      setLoaded(true);
    }
  }
  useEffect(() => { load(); }, [reload]);

  async function act(r: Reservation, action: "approve" | "reject" | "start-session") {
    setBusy(r.reservation_id);
    setNotice(null);
    const name = r.student_name || `Student #${r.account_id}`;
    try {
      const res = await fetch(`${SERVER}/api/admin/reservations/${r.reservation_id}/${action}`, { method: "POST", credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(
          data.message === "Conflict detected"
            ? `PC ${r.pc_num} in ${labName(r.lab_room)} is already booked for that slot.`
            : data.message,
        );
      }
      const before = all;
      const after = await load();
      if (action === "approve") {
        // approving also rejects other pending requests for the same PC and slot; say so
        const bumped = after.filter(x =>
          x.status === "rejected" && x.reservation_id !== r.reservation_id &&
          before.some(b => b.reservation_id === x.reservation_id && b.status === "pending"),
        ).length;
        setNotice({ tone: "ok", text: `Approved ${name}'s reservation.${bumped ? ` ${bumped} other ${bumped === 1 ? "request" : "requests"} for the same PC and slot ${bumped === 1 ? "was" : "were"} rejected.` : ""}` });
      } else if (action === "reject") {
        setNotice({ tone: "ok", text: `Rejected ${name}'s reservation.` });
      } else {
        setNotice({ tone: "ok", text: `${name} is now sitting in at ${labName(r.lab_room)}, PC ${r.pc_num}.` });
      }
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "That didn't work. Try again." });
    } finally {
      setBusy(null);
    }
  }

  /* ───── derived ───── */
  const today = now ? startOfDay(now) : null;
  const daysFromToday = (s?: string) => {
    const d = localDay(s);
    return d && today ? Math.round((d.getTime() - today.getTime()) / DAY) : null;
  };
  const daysAgo = (s: string | null) => (today && s ? Math.floor((today.getTime() - startOfDay(parseDate(s)).getTime()) / DAY) : -1);

  const pending = all.filter(r => r.status === "pending");
  const approved = all.filter(r => r.status === "approved");
  const nextDays = (rows: Reservation[]) => Array.from({ length: 14 }, (_, i) => rows.filter(r => daysFromToday(r.reservation_date) === i).length);
  const oldestPending = pending.reduce<Reservation | null>((o, r) => (!o || (r.created_at ?? "") < (o.created_at ?? "") ? r : o), null);
  const todayApproved = approved.filter(r => daysFromToday(r.reservation_date) === 0);

  const received = Array(14).fill(0);
  all.forEach(r => { const i = daysAgo(r.created_at); if (i >= 0 && i < 14) received[13 - i]++; });
  const thisWeek = received.slice(7).reduce((a, b) => a + b, 0);
  const lastWeek = received.slice(0, 7).reduce((a, b) => a + b, 0);

  const inLab = all.filter(r => !lab || String(r.lab_id) === lab);
  const countOf = (s: Status) => (s === "all" ? inLab.length : inLab.filter(r => r.status === s).length);
  const q = search.trim().toLowerCase();
  const shown = inLab
    .filter(r => status === "all" || r.status === status)
    .filter(r => !q || `${r.student_name} ${r.id_num} ${labName(r.lab_room)} pc ${r.pc_num} ${r.reason}`.toLowerCase().includes(q))
    // upcoming first for open requests; newest first for the rest
    .sort((a, b) =>
      status === "pending" || status === "approved"
        ? `${a.reservation_date ?? "9"}${a.time_slot}`.localeCompare(`${b.reservation_date ?? "9"}${b.time_slot}`)
        : `${b.created_at ?? b.reservation_date ?? ""}`.localeCompare(`${a.created_at ?? a.reservation_date ?? ""}`),
    );
  const pager = usePagination(shown, 10);

  // approved bookings for the next 7 days, grouped by day
  const upcoming = approved
    .filter(r => { const d = daysFromToday(r.reservation_date); return d !== null && d >= 0 && d < 7; })
    .sort((a, b) => `${a.reservation_date}${a.time_slot}`.localeCompare(`${b.reservation_date}${b.time_slot}`));
  const upcomingDays = [...new Set(upcoming.map(r => r.reservation_date!))];

  const v = (n: number) => (loaded ? n.toLocaleString() : "—");

  return (
    <AdminPage
      title="Reservations"
      subtitle="Review student requests to use a lab PC, then start the session when they arrive."
      actions={<IconAction icon="bi-arrow-clockwise" label="Refresh" onClick={() => setReload(n => n + 1)} />}
    >
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-hourglass-split" chip="gold" title="Waiting for review"
          value={v(pending.length)}
          delta={loaded && now ? <span className="text-tertiary">{!oldestPending ? "You're all caught up" : oldestPending.created_at ? `Oldest sent ${ago(oldestPending.created_at, now).toLowerCase()}` : `${pending.length} to review`}</span> : null}
          spark={<DotSpark values={nextDays(pending)} color="#C4A13A" label="Pending requests by reserved date, next 14 days" />}
        />
        <Metric
          icon="bi-calendar-check" chip="violet" title="Booked for today"
          value={v(todayApproved.length)}
          delta={loaded ? <span className="text-tertiary">{approved.length} approved in total</span> : null}
          spark={<DotSpark values={nextDays(approved)} color="var(--accent)" label="Approved reservations by date, next 14 days" />}
        />
        <Metric
          icon="bi-inbox" chip="green" title="Requests this week"
          value={v(thisWeek)}
          delta={loaded ? change(thisWeek, lastWeek, "vs last week") : null}
          spark={<DotSpark values={received} color="#3F9473" label="Requests received per day, last 14 days" />}
        />
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-3.5 items-start">
        <Card padded={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Requests</h2>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <SelectField label="Filter by lab" value={lab} onChange={setLab} className="w-full sm:w-[150px]">
                <option value="">All labs</option>
                {labs.map(l => <option key={l.lab_id} value={String(l.lab_id)}>{labName(l.lab_room)}</option>)}
              </SelectField>
              <SearchField value={search} onChange={setSearch} placeholder="Search student, PC or reason" className="w-full sm:w-[240px]" />
            </div>
          </div>

          <div role="tablist" aria-label="Filter by status" className="admin-scroll flex gap-1.5 overflow-x-auto px-[18px] pb-3.5">
            {STATUSES.map(s => (
              <FilterChip key={s.value} label={s.label} count={loaded ? countOf(s.value) : undefined} active={status === s.value} onClick={() => setStatus(s.value)} />
            ))}
          </div>

          {pager.rows.length ? (
            <div className={table.wrap}>
              <table className={`${table.table} min-w-[620px]`}>
                <thead>
                  <tr className={table.headRow}>
                    {["Student", "Reserved for", "Lab · PC", "Reason", ...(status === "all" ? ["Status"] : []), ""].map((h, i) => <th key={i} className={table.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map(r => {
                    const st = r.status.toLowerCase();
                    const name = r.student_name || `Student #${r.account_id}`;
                    const d = daysFromToday(r.reservation_date);
                    const late = st === "pending" && d !== null && d < 0;
                    const isBusy = busy === r.reservation_id;
                    return (
                      <tr key={r.reservation_id} className={table.row}>
                        <td className={table.td}>
                          <span className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-[10.5px] font-bold flex items-center justify-center shrink-0">{initials(name)}</span>
                            <span className="leading-tight">
                              <span className="block font-semibold whitespace-nowrap">{name}</span>
                              {r.id_num && <span className="block text-[11.5px] text-tertiary tabular-nums">{r.id_num}</span>}
                            </span>
                          </span>
                        </td>
                        <td className={`${table.td} whitespace-nowrap leading-tight`}>
                          <span className={`block font-semibold ${late ? "text-[#B4443A] dark:text-[#F29A92]" : ""}`}>
                            {d === 0 ? "Today" : d === 1 ? "Tomorrow" : fmtDay(r.reservation_date)}
                          </span>
                          <span className="block text-[11.5px] text-tertiary">{late ? "Date has passed" : fmtSlot(r.time_slot)}</span>
                        </td>
                        <td className={`${table.td} whitespace-nowrap`}>{labName(r.lab_room || r.lab_id)}<span className="text-tertiary"> · PC {r.pc_num}</span></td>
                        <td className={`${table.td} max-w-[220px] leading-tight`}>
                          <span className="block text-secondary truncate" title={r.reason}>{r.reason}</span>
                          {r.created_at && now && <span className="block text-[11.5px] text-tertiary" title={fmtDate(r.created_at)}>Sent {ago(r.created_at, now).toLowerCase()}</span>}
                        </td>
                        {status === "all" && <td className={table.td}><Badge tone={st === "completed" ? "blue" : statusTone(st)} dot>{capitalize(r.status)}</Badge></td>}
                        <td className={`${table.td} text-right`}>
                          <span className="inline-flex gap-1.5">
                            {st === "pending" && <>
                              <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => act(r, "reject")}>Reject</Button>
                              <Button size="sm" variant="primary" icon="bi-check-lg" disabled={isBusy || late} title={late ? "The reserved date has passed" : undefined} onClick={() => act(r, "approve")}>Approve</Button>
                            </>}
                            {st === "approved" && (
                              <Button size="sm" variant="soft" icon="bi-box-arrow-in-right" disabled={isBusy} onClick={() => act(r, "start-session")}>
                                {isBusy ? "Starting…" : "Start session"}
                              </Button>
                            )}
                          </span>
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
                icon="bi-calendar-x"
                title={!loaded ? "Loading…" : q ? "No matching reservations" : status === "pending" ? "Nothing waiting for review" : `No ${status === "all" ? "" : status + " "}reservations`}
                text={!loaded ? undefined : q ? "Try a different name, PC or reason." : status === "pending" ? "New requests from students will show up here." : "Try another status or lab."}
              />
            </div>
          )}
          {shown.length > 0 && <Pagination {...pager} />}
        </Card>

        {/* ───── coming up ───── */}
        <Card>
          <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Coming up</h2>
          <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">Approved bookings for the next 7 days</p>
          {upcomingDays.length ? (
            <div className="mt-4 flex flex-col gap-4">
              {upcomingDays.map(day => {
                const d = daysFromToday(day);
                return (
                  <section key={day}>
                    <p className="m-0 mb-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-tertiary">{d === 0 ? "Today" : d === 1 ? "Tomorrow" : fmtDay(day)}</p>
                    <ul className="list-none m-0 p-0 flex flex-col">
                      {upcoming.filter(r => r.reservation_date === day).map(r => (
                        <li key={r.reservation_id} className="flex items-center gap-3 py-2 border-b last:border-0 border-default">
                          <span className="w-[3px] self-stretch rounded-full bg-[var(--accent)] shrink-0" aria-hidden />
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block text-[13px] font-semibold truncate">{r.student_name || `Student #${r.account_id}`}</span>
                            <span className="block text-[11.5px] text-tertiary truncate">{fmtSlot(r.time_slot)} · {labName(r.lab_room)} · PC {r.pc_num}</span>
                          </span>
                          {d === 0 && (
                            <Button size="sm" variant="secondary" disabled={busy === r.reservation_id} onClick={() => act(r, "start-session")}>Start</Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          ) : <Empty icon="bi-calendar" title={loaded ? "Nothing booked this week" : "Loading…"} />}
        </Card>
      </div>
    </AdminPage>
  );
}
