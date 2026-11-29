import { useEffect, useState } from "react";
import { AdminPage, Badge, Button, Card, CardHeader, Empty, IconAction, Loading, Modal, Pagination, SearchField, Tabs, fmtDate, fmtTime, table, usePagination, Notice } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Sit-In Records | CCS Sit-In Admin" }];
}

type SitInRecord = {
  sit_in_id: number;
  id_num: string | number;
  first_name: string;
  last_name: string;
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
const POINT_OPTIONS = [5, 10, 15, 20, 50];

const recordTone = (status: string) => (status === "Active" ? "green" : status === "Ended" ? "gray" : "red");

export default function AllSitInRecords() {
  const [records, setRecords] = useState<SitInRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const [viewing, setViewing] = useState<SitInRecord | null>(null);
  const [rewarding, setRewarding] = useState<SitInRecord | null>(null);
  const [deleting, setDeleting] = useState<SitInRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch(`${SERVER}/api/getsitinrecords`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setRecords(Array.isArray(data.records) ? data.records : []))
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleAddPoints(points: number) {
    if (!rewarding) return;
    setBusy(true);
    try {
      const res = await fetch(`${SERVER}/api/students/${rewarding.id_num}/add-points`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ points, sit_in_id: rewarding.sit_in_id }),
      });
      const data = await res.json();
      if (data.success) {
        setRecords(prev => prev.map(r => (r.sit_in_id === rewarding.sit_in_id ? { ...r, points_given: 1 } : r)));
        setNotice({ tone: "ok", text: `Gave ${points} points to ${rewarding.first_name} ${rewarding.last_name}.` });
      } else {
        setNotice({ tone: "error", text: data.message || "Couldn't add points." });
      }
    } catch {
      setNotice({ tone: "error", text: "Couldn't reach the server. Try again." });
    } finally {
      setBusy(false);
      setRewarding(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      const res = await fetch(`${SERVER}/api/deletesitin/${deleting.sit_in_id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (data.success) {
        setRecords(prev => prev.filter(r => r.sit_in_id !== deleting.sit_in_id));
        setNotice({ tone: "ok", text: `Deleted sit-in #${deleting.sit_in_id}.` });
      } else {
        setNotice({ tone: "error", text: data.message || "Couldn't delete the record." });
      }
    } catch {
      setNotice({ tone: "error", text: "Couldn't reach the server. Try again." });
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  const q = query.trim().toLowerCase();
  const filtered = records.filter(r =>
    (status === "all" || r.status === status) &&
    (!q || `${r.first_name} ${r.last_name} ${r.id_num} ${r.lab_room} ${r.purpose}`.toLowerCase().includes(q)),
  );
  const pager = usePagination(filtered, 10);
  const count = (s: StatusFilter) => (s === "all" ? records.length : records.filter(r => r.status === s).length);

  return (
    <AdminPage title="Sit-In Records" subtitle="Every lab session, past and present.">
      {notice && (
        <Notice tone={notice.tone}>{notice.text}</Notice>
      )}

      <Card padded={false}>
        <div className="px-[18px] py-4 flex flex-col gap-3">
          <CardHeader
            title="All records"
            subtitle={loading ? "Loading…" : `${filtered.length} of ${records.length} shown`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              label="Filter by status"
              value={status}
              onChange={setStatus}
              options={[
                { value: "all", label: "All", count: count("all") },
                { value: "Active", label: "Active", count: count("Active") },
                { value: "Ended", label: "Ended", count: count("Ended") },
              ]}
            />
            <SearchField value={query} onChange={setQuery} placeholder="Search name, ID, lab or purpose" className="w-full sm:w-[300px] ml-auto" />
          </div>
        </div>

        {loading ? <Loading text="Loading records…" /> : filtered.length === 0 ? (
          <Empty icon="bi-archive" title={q || status !== "all" ? "No matching records" : "No sit-in records yet"} text={q || status !== "all" ? "Try a different search or status." : undefined} />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  <th className={table.th}>Student</th>
                  <th className={table.th}>Purpose</th>
                  <th className={table.th}>Lab · PC</th>
                  <th className={table.th}>Date</th>
                  <th className={table.th}>Time</th>
                  <th className={table.th}>Status</th>
                  <th className={`${table.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {pager.rows.map(rec => (
                  <tr key={rec.sit_in_id} className={table.row}>
                    <td className={table.td}>
                      <span className="block font-semibold whitespace-nowrap">{rec.first_name} {rec.last_name}</span>
                      <span className="block text-[0.8rem] text-secondary tabular-nums">{rec.id_num}</span>
                    </td>
                    <td className={`${table.td} text-secondary max-w-[200px] truncate`}>{rec.purpose}</td>
                    <td className={`${table.td} whitespace-nowrap`}>{rec.lab_room}{rec.pc_num ? <span className="text-secondary"> · PC {rec.pc_num}</span> : null}</td>
                    <td className={`${table.td} whitespace-nowrap`}>{fmtDate(rec.created_at)}</td>
                    <td className={`${table.td} text-secondary whitespace-nowrap tabular-nums`}>
                      {fmtTime(rec.created_at)}{rec.ended_at ? ` – ${fmtTime(rec.ended_at)}` : ""}
                    </td>
                    <td className={table.td}><Badge tone={recordTone(rec.status)} dot>{rec.status}</Badge></td>
                    <td className={`${table.td} text-right whitespace-nowrap`}>
                      <IconAction icon="bi-eye" label={`View sit-in #${rec.sit_in_id}`} onClick={() => setViewing(rec)} />
                      {rec.points_given !== 1 && (
                        <IconAction icon="bi-star" label={`Give points to ${rec.first_name} ${rec.last_name}`} onClick={() => setRewarding(rec)} />
                      )}
                      <IconAction icon="bi-trash3" tone="danger" label={`Delete sit-in #${rec.sit_in_id}`} onClick={() => setDeleting(rec)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && filtered.length > 0 && <Pagination {...pager} />}
      </Card>

      {/* session details */}
      <Modal
        open={!!viewing}
        title="Session details"
        subtitle={viewing ? `Sit-in #${viewing.sit_in_id}` : undefined}
        onClose={() => setViewing(null)}
        footer={<Button onClick={() => setViewing(null)}>Close</Button>}
      >
        {viewing && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] p-4">
              <div className="min-w-0">
                <p className="m-0 font-semibold">{viewing.first_name} {viewing.last_name}</p>
                <p className="m-0 text-[0.84rem] text-secondary">{viewing.id_num}</p>
              </div>
              <Badge tone={recordTone(viewing.status)} dot>{viewing.status}</Badge>
            </div>
            <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
              {[
                ["Purpose", viewing.purpose],
                ["Lab", viewing.lab_room],
                ["PC", viewing.pc_num ? `PC ${viewing.pc_num}` : "—"],
                ["Sessions left", viewing.sessions ?? "—"],
                ["Date", fmtDate(viewing.created_at)],
                ["Time", `${fmtTime(viewing.created_at)} – ${viewing.ended_at ? fmtTime(viewing.ended_at) : "now"}`],
              ].map(([k, v]) => (
                <div key={k as string}>
                  <dt className="text-[0.8rem] text-secondary">{k}</dt>
                  <dd className="m-0 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="m-0 mb-1.5 text-[0.8rem] text-secondary">Feedback</p>
              {viewing.feedback
                ? <p className="m-0 rounded-xl bg-[var(--surface)] p-4 text-[13px] leading-relaxed">{viewing.feedback}</p>
                : <p className="m-0 text-[13px] text-secondary">No feedback yet.</p>}
            </div>
          </div>
        )}
      </Modal>

      {/* give points */}
      <Modal
        open={!!rewarding}
        title="Give points"
        subtitle={rewarding ? `For ${rewarding.first_name} ${rewarding.last_name}'s sit-in on ${fmtDate(rewarding.created_at)}. Points can be given once per sit-in.` : undefined}
        onClose={() => setRewarding(null)}
        width="max-w-[440px]"
        footer={<Button variant="ghost" onClick={() => setRewarding(null)}>Cancel</Button>}
      >
        <div className="grid grid-cols-5 gap-2">
          {POINT_OPTIONS.map(p => (
            <Button key={p} variant="soft" disabled={busy} onClick={() => handleAddPoints(p)} className="!px-0 tabular-nums">+{p}</Button>
          ))}
        </div>
      </Modal>

      {/* delete */}
      <Modal
        open={!!deleting}
        title="Delete this record?"
        subtitle={deleting ? `Sit-in #${deleting.sit_in_id} for ${deleting.first_name} ${deleting.last_name} will be removed. This can't be undone.` : undefined}
        onClose={() => setDeleting(null)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-trash" disabled={busy} onClick={handleDelete}>Delete record</Button>
        </>}
       />
    </AdminPage>
  );
}
