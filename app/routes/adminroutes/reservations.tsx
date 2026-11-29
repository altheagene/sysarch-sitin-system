import { useEffect, useState } from "react";
import { AdminPage, Badge, Button, Card, CardHeader, Empty, Loading, Pagination, SearchField, SelectField, Tabs, fmtDate, statusTone, table, usePagination } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Reservations | CCS Sit-In Admin" }];
}

type Reservation = {
  reservation_id: number;
  student_name?: string;
  account_id: number;
  lab_id: number;
  lab_room?: string;
  pc_num: number;
  time_slot: string;
  reason: string;
  status: string;
  created_at: string;
};

type Lab = {
  lab_id: number;
  lab_room: string;
};

type StatusFilter = "pending" | "approved" | "completed" | "rejected" | "cancelled" | "all";

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export default function AdminReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [selectedLab, setSelectedLab] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("pending");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  async function fetchReservations() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedStatus !== "all") params.set("status", selectedStatus);
      if (selectedLab) params.set("lab_id", selectedLab);

      const res = await fetch(`${SERVER}/api/admin/reservations?${params}`, { credentials: "include" });
      const data = await res.json();
      if (data.success) setReservations(data.reservations);
    } catch {
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLabs() {
    try {
      const res = await fetch(`${SERVER}/api/laboratories`);
      const data = await res.json();
      setLabs(Array.isArray(data) ? data : []);
    } catch {
      setLabs([]);
    }
  }

  useEffect(() => { fetchLabs(); }, []);
  useEffect(() => { fetchReservations(); }, [selectedLab, selectedStatus]);

  async function runAction(id: number, action: "approve" | "reject") {
    setActionLoading(id);
    try {
      const res = await fetch(`${SERVER}/api/admin/reservations/${id}/${action}`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (data.success) fetchReservations();
    } finally {
      setActionLoading(null);
    }
  }

  async function handleStartSession(id: number) {
    setActionLoading(id);
    try {
      const res = await fetch(`${SERVER}/api/admin/reservations/${id}/start-session`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (data.success) {
        setReservations(prev => prev.map(r => (r.reservation_id === id ? { ...r, status: "completed" } : r)));
      }
    } finally {
      setActionLoading(null);
    }
  }

  const keyword = search.trim().toLowerCase();
  const filtered = reservations.filter(r =>
    !keyword ||
    r.student_name?.toLowerCase().includes(keyword) ||
    String(r.account_id).includes(keyword) ||
    r.lab_room?.toLowerCase().includes(keyword) ||
    String(r.pc_num).includes(keyword) ||
    r.reason?.toLowerCase().includes(keyword),
  );

  const pager = usePagination(filtered, 10);
  const statusLabel = STATUS_TABS.find(t => t.value === selectedStatus)?.label ?? "All";

  return (
    <AdminPage title="Reservations" subtitle="Review student requests to use a lab PC.">
      <Card padded={false}>
        <div className="px-[18px] py-4 flex flex-col gap-3">
          <CardHeader
            title={selectedStatus === "all" ? "All reservations" : `${statusLabel} reservations`}
            subtitle={loading ? "Loading…" : keyword ? `${filtered.length} of ${reservations.length} shown` : `${reservations.length} reservation${reservations.length === 1 ? "" : "s"}`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Tabs label="Filter by status" options={STATUS_TABS} value={selectedStatus} onChange={setSelectedStatus} />
            <div className="flex flex-wrap gap-3 ml-auto w-full lg:w-auto">
              <SelectField label="Filter by lab" value={selectedLab} onChange={setSelectedLab} className="w-full sm:w-[180px]">
                <option value="">All labs</option>
                {labs.map(lab => <option key={lab.lab_id} value={String(lab.lab_id)}>{lab.lab_room}</option>)}
              </SelectField>
              <SearchField value={search} onChange={setSearch} placeholder="Search student, PC or reason" className="w-full sm:w-[260px]" />
            </div>
          </div>
        </div>

        {loading ? <Loading text="Loading reservations…" /> : filtered.length === 0 ? (
          <Empty
            icon="bi-calendar-x"
            title={keyword ? "No matching reservations" : `No ${selectedStatus === "all" ? "" : statusLabel.toLowerCase() + " "}reservations`}
            text={keyword ? "Try a different name, PC or reason." : selectedStatus === "pending" ? "You're all caught up." : "Try another status or lab."}
          />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  <th className={table.th}>Student</th>
                  <th className={table.th}>Lab · PC</th>
                  <th className={table.th}>Time slot</th>
                  <th className={table.th}>Reason</th>
                  <th className={table.th}>Requested</th>
                  <th className={table.th}>Status</th>
                  <th className={`${table.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {pager.rows.map(r => {
                  const status = r.status.toLowerCase();
                  const busy = actionLoading === r.reservation_id;
                  const name = r.student_name || `User #${r.account_id}`;
                  return (
                    <tr key={r.reservation_id} className={table.row}>
                      <td className={table.td}>
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-[#F1ECFD] dark:bg-[#5523B5]/25 text-[#5523B5] dark:text-[#D9CCFA] text-[0.78rem] font-bold flex items-center justify-center shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-semibold whitespace-nowrap">{name}</span>
                        </div>
                      </td>
                      <td className={`${table.td} whitespace-nowrap`}>
                        {r.lab_room || `Lab ${r.lab_id}`} <span className="text-secondary">· PC {r.pc_num}</span>
                      </td>
                      <td className={`${table.td} whitespace-nowrap`}>{r.time_slot}</td>
                      <td className={`${table.td} text-secondary max-w-[240px] truncate`} title={r.reason}>{r.reason}</td>
                      <td className={`${table.td} text-secondary whitespace-nowrap`}>{fmtDate(r.created_at)}</td>
                      <td className={table.td}><Badge tone={status === "completed" ? "blue" : statusTone(status)} dot>{capitalize(r.status)}</Badge></td>
                      <td className={`${table.td} text-right`}>
                        <div className="inline-flex gap-2">
                          {status === "pending" && <>
                            <Button size="sm" variant="success" icon="bi-check-lg" disabled={busy} onClick={() => runAction(r.reservation_id, "approve")}>Approve</Button>
                            <Button size="sm" variant="ghost" icon="bi-x-lg" disabled={busy} onClick={() => runAction(r.reservation_id, "reject")}>Reject</Button>
                          </>}
                          {status === "approved" && (
                            <Button size="sm" variant="soft" icon="bi-play-fill" disabled={busy} onClick={() => handleStartSession(r.reservation_id)}>
                              {busy ? "Starting…" : "Start session"}
                            </Button>
                          )}
                          {!["pending", "approved"].includes(status) && <span className="text-tertiary">—</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && filtered.length > 0 && <Pagination {...pager} />}
      </Card>
    </AdminPage>
  );
}
