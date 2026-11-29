import { useEffect, useState } from "react";
import SearchModal from "~/components/searchModal";
import { AdminPage, Badge, Button, Card, CardHeader, Empty, Loading, SearchField, StatCard, fmtTime, table, Notice } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Current Sit-In | CCS Sit-In Admin" }];
}

type SitIn = {
  lab_id: number;
  sit_in_id: number;
  first_name: string;
  middle_name: string;
  last_name: string;
  id_num: string;
  purpose: string;
  lab_room: string;
  remaining_sessions: number;
  status: string;
  time_in?: string;
  created_at?: string;
  pc_num?: number;
};

export default function CurrentSitIn() {
  const [showModal, setShowModal] = useState(false);
  const [sitIns, setSitIns] = useState<SitIn[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchSitIns();
  }, []);

  async function fetchSitIns() {
    setLoading(true);
    try {
      const res = await fetch(`${SERVER}/api/getsitins`, { credentials: "include" });
      const data = await res.json();
      setSitIns(data.sit_ins || []);
    } catch (err) {
      console.error(err);
      setSitIns([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleEndSitIn(sit: SitIn) {
    setActionLoading(sit.sit_in_id);
    setNotice(null);
    try {
      const res = await fetch(`${SERVER}/api/endsitin/${sit.sit_in_id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_num: sit.id_num }),
      });
      const data = await res.json();
      if (res.ok) {
        setSitIns(prev => prev.filter(s => s.sit_in_id !== sit.sit_in_id));
        setNotice({ tone: "ok", text: `Ended the sit-in for ${sit.first_name} ${sit.last_name}.` });
      } else {
        setNotice({ tone: "error", text: data.message || "Couldn't end the sit-in." });
      }
    } catch {
      setNotice({ tone: "error", text: "Couldn't reach the server. Try again." });
    } finally {
      setActionLoading(null);
    }
  }

  const q = searchTerm.trim().toLowerCase();
  const filtered = sitIns.filter(sit =>
    !q ||
    `${sit.first_name} ${sit.last_name}`.toLowerCase().includes(q) ||
    String(sit.id_num).toLowerCase().includes(q) ||
    sit.lab_room?.toLowerCase().includes(q),
  );

  const labsInUse = new Set(sitIns.map(s => s.lab_room || s.lab_id)).size;
  const lowSessions = sitIns.filter(s => s.remaining_sessions <= 5).length;

  return (
    <AdminPage
      title="Current Sit-In"
      subtitle="Students who are in a lab right now. End a session when they leave."
      actions={<>
        <Button variant="primary" icon="bi-plus-lg" onClick={() => setShowModal(true)}>Log a sit-in</Button>
        <Button icon="bi-arrow-clockwise" onClick={fetchSitIns}>Refresh</Button>
      </>}
    >
      {showModal && <SearchModal show={showModal} close={() => { setShowModal(false); fetchSitIns(); }} />}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard tone="green" icon="bi-person-workspace" label="In the lab now" value={loading ? "—" : sitIns.length} />
        <StatCard tone="blue" icon="bi-pc-display" label="Labs in use" value={loading ? "—" : labsInUse} />
        <StatCard tone="gold" icon="bi-hourglass-split" label="5 or fewer sessions left" value={loading ? "—" : lowSessions} />
      </div>

      {notice && (
        <Notice tone={notice.tone}>{notice.text}</Notice>
      )}

      <Card padded={false}>
        <div className="px-[18px] py-4">
          <CardHeader
            title="Active sessions"
            subtitle={q ? `${filtered.length} of ${sitIns.length} shown` : `${sitIns.length} session${sitIns.length === 1 ? "" : "s"}`}
            action={<SearchField value={searchTerm} onChange={setSearchTerm} placeholder="Search name, ID or lab" className="w-full sm:w-[280px]" />}
          />
        </div>

        {loading ? <Loading text="Loading sit-ins…" /> : filtered.length === 0 ? (
          <Empty
            icon="bi-door-open"
            title={q ? "No matching sit-ins" : "No one is sitting in"}
            text={q ? "Try a different name, ID or lab." : "Use “Log a sit-in” when a student arrives."}
          />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  <th className={table.th}>Student</th>
                  <th className={table.th}>Purpose</th>
                  <th className={table.th}>Lab</th>
                  <th className={table.th}>PC</th>
                  <th className={table.th}>Time in</th>
                  <th className={table.th}>Sessions left</th>
                  <th className={table.th}>Status</th>
                  <th className={`${table.th} text-right`}><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(sit => (
                  <tr key={sit.sit_in_id} className={table.row}>
                    <td className={table.td}>
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[#F1ECFD] dark:bg-[#5523B5]/25 text-[#5523B5] dark:text-[#D9CCFA] text-[0.78rem] font-bold flex items-center justify-center shrink-0">
                          {sit.first_name?.charAt(0)}{sit.last_name?.charAt(0)}
                        </span>
                        <span className="leading-tight min-w-0">
                          <span className="block font-semibold whitespace-nowrap">
                            {sit.first_name} {sit.middle_name ? sit.middle_name.charAt(0) + ". " : ""}{sit.last_name}
                          </span>
                          <span className="block text-[0.8rem] text-secondary tabular-nums">{sit.id_num}</span>
                        </span>
                      </div>
                    </td>
                    <td className={`${table.td} text-secondary max-w-[220px] truncate`}>{sit.purpose}</td>
                    <td className={`${table.td} whitespace-nowrap`}>{sit.lab_room || `Lab ${sit.lab_id}`}</td>
                    <td className={`${table.td} tabular-nums`}>{sit.pc_num ? `PC ${sit.pc_num}` : "—"}</td>
                    <td className={`${table.td} text-secondary whitespace-nowrap`}>{fmtTime(sit.time_in || sit.created_at)}</td>
                    <td className={table.td}>
                      <Badge tone={sit.remaining_sessions > 5 ? "gray" : sit.remaining_sessions > 0 ? "amber" : "red"}>
                        {sit.remaining_sessions} left
                      </Badge>
                    </td>
                    <td className={table.td}><Badge tone="green" dot>{sit.status || "Active"}</Badge></td>
                    <td className={`${table.td} text-right`}>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={actionLoading === sit.sit_in_id ? undefined : "bi-box-arrow-right"}
                        disabled={actionLoading === sit.sit_in_id}
                        onClick={() => handleEndSitIn(sit)}
                        aria-label={`End sit-in for ${sit.first_name} ${sit.last_name}`}
                      >
                        {actionLoading === sit.sit_in_id ? "Ending…" : "End"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </AdminPage>
  );
}
