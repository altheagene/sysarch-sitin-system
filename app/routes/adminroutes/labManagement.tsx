import { useEffect, useState } from "react";
import { AdminPage, Badge, Button, Card, CardHeader, Empty, FormField, Loading, Modal, StatCard, Tabs, inputCls, labName } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Laboratories | CCS Sit-In Admin" }];
}

type Software = {
  software_id: number;
  name: string;
  version: string;
  publisher: string;
};

type Lab = {
  lab_id: number;
  lab_room: string;
};

type PC = {
  pc_id: number;
  pc_num: number;
  status: string;
  lab_id: number;
};

type Tab = "pcs" | "software";

const PC_STATUS: Record<string, { label: string; dot: string; tone: "green" | "red" | "amber" }> = {
  available: { label: "Available", dot: "bg-emerald-500", tone: "green" },
  unavailable: { label: "Unavailable", dot: "bg-red-500", tone: "red" },
  "under maintenance": { label: "Maintenance", dot: "bg-amber-500", tone: "amber" },
};

type SoftwareForm = { name: string; version: string; publisher: string };
const EMPTY_FORM: SoftwareForm = { name: "", version: "", publisher: "" };

export default function SoftwareManagement() {
  const [activeTab, setActiveTab] = useState<Tab>("pcs");
  const [labs, setLabs] = useState<Lab[]>([]);
  const [labsLoaded, setLabsLoaded] = useState(false);
  const [selectedLab, setSelectedLab] = useState<number | null>(null);

  const [pcs, setPcs] = useState<PC[]>([]);
  const [pcLoading, setPcLoading] = useState(false);
  const [selectedPCs, setSelectedPCs] = useState<number[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const [softwareList, setSoftwareList] = useState<Software[]>([]);
  const [softwareLoading, setSoftwareLoading] = useState(false);

  // one modal handles both adding and editing software
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Software | null>(null);
  const [form, setForm] = useState<SoftwareForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Software | null>(null);

  useEffect(() => {
    fetch(`${SERVER}/api/laboratories`)
      .then(res => res.json())
      .then((data: Lab[]) => {
        const list = Array.isArray(data) ? data : [];
        setLabs(list);
        if (list.length > 0) setSelectedLab(list[0].lab_id);
      })
      .catch(() => setLabs([]))
      .finally(() => setLabsLoaded(true));
  }, []);

  useEffect(() => {
    if (!selectedLab) return;
    setSelectedPCs([]);

    setPcLoading(true);
    fetch(`${SERVER}/api/pcs/${selectedLab}`)
      .then(res => res.json())
      .then(data => setPcs(data.pcs || []))
      .catch(() => setPcs([]))
      .finally(() => setPcLoading(false));

    setSoftwareLoading(true);
    fetch(`${SERVER}/api/software/${selectedLab}`)
      .then(res => res.json())
      .then(data => setSoftwareList(data.software || []))
      .catch(() => setSoftwareList([]))
      .finally(() => setSoftwareLoading(false));
  }, [selectedLab]);

  /* ───── PCs ───── */
  function togglePC(pc_id: number) {
    setSelectedPCs(prev => (prev.includes(pc_id) ? prev.filter(id => id !== pc_id) : [...prev, pc_id]));
  }

  function toggleSelectAll() {
    setSelectedPCs(selectedPCs.length === pcs.length ? [] : pcs.map(pc => pc.pc_id));
  }

  async function bulkUpdatePCs(status: string) {
    if (!selectedLab || selectedPCs.length === 0) return;
    setBulkUpdating(true);
    try {
      const res = await fetch(`${SERVER}/api/pcs/bulk-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pc_ids: selectedPCs, status }),
      });
      const data = await res.json();
      if (data.success) {
        setPcs(prev => prev.map(pc => (selectedPCs.includes(pc.pc_id) ? { ...pc, status } : pc)));
        setSelectedPCs([]);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setBulkUpdating(false);
    }
  }

  /* ───── software ───── */
  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(s: Software) {
    setEditing(s);
    setForm({ name: s.name || "", version: s.version || "", publisher: s.publisher || "" });
    setFormError(null);
    setFormOpen(true);
  }

  async function saveSoftware() {
    if (!form.name.trim() || !selectedLab) {
      setFormError("Add the software name.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(editing ? `${SERVER}/api/software/${editing.software_id}` : `${SERVER}/api/software/${selectedLab}`, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      if (editing) {
        setSoftwareList(prev => prev.map(s => (s.software_id === editing.software_id ? { ...s, ...form } : s)));
      } else {
        setSoftwareList(prev => [...prev, data.software]);
      }
      setFormOpen(false);
    } catch {
      setFormError("Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function removeSoftware() {
    if (!removing) return;
    try {
      const res = await fetch(`${SERVER}/api/software/${removing.software_id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) setSoftwareList(prev => prev.filter(s => s.software_id !== removing.software_id));
    } catch (err) {
      console.log(err);
    } finally {
      setRemoving(null);
    }
  }

  const labTitle = labName(labs.find(l => l.lab_id === selectedLab)?.lab_room);
  const counts = {
    available: pcs.filter(p => p.status === "available").length,
    unavailable: pcs.filter(p => p.status === "unavailable").length,
    maintenance: pcs.filter(p => p.status === "under maintenance").length,
  };
  const v = (n: number) => (pcLoading ? "—" : n);
  const allSelected = pcs.length > 0 && selectedPCs.length === pcs.length;

  return (
    <AdminPage title="Laboratories" subtitle="PC availability and installed software for each lab.">
      {!labsLoaded ? <Card><Loading text="Loading laboratories…" /></Card> : labs.length === 0 ? (
        <Card><Empty icon="bi-building" title="No laboratories found" /></Card>
      ) : (
        <>
          <Tabs
            label="Laboratory"
            value={String(selectedLab ?? "")}
            onChange={id => setSelectedLab(Number(id))}
            options={labs.map(l => ({ value: String(l.lab_id), label: labName(l.lab_room) }))}
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <StatCard tone="violet" icon="bi-pc-display" label="PCs" value={v(pcs.length)} />
            <StatCard tone="green" icon="bi-check2-circle" label="Available" value={v(counts.available)} />
            <StatCard tone="rose" icon="bi-x-circle" label="Unavailable" value={v(counts.unavailable)} />
            <StatCard tone="gold" icon="bi-tools" label="Maintenance" value={v(counts.maintenance)} />
          </div>

          <Card padded={false}>
            <div className="px-[18px] py-4 flex flex-col gap-3">
              <CardHeader
                title={labTitle}
                subtitle={`${pcs.length} PCs · ${softwareList.length} software`}
                action={
                  <Tabs
                    label="Section"
                    value={activeTab}
                    onChange={setActiveTab}
                    options={[{ value: "pcs", label: "PCs" }, { value: "software", label: "Software", count: softwareList.length }]}
                  />
                }
              />
            </div>

            {activeTab === "pcs" && (
              <div className="px-5 pb-5">
                {/* selection toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4 min-h-11">
                  <div className="flex items-center gap-3">
                    <Button size="sm" variant="secondary" onClick={toggleSelectAll} disabled={pcs.length === 0}>
                      {allSelected ? "Clear selection" : "Select all"}
                    </Button>
                    <span className="text-[0.86rem] text-secondary">
                      {selectedPCs.length > 0 ? `${selectedPCs.length} selected` : "Click PCs to select them, then set a status."}
                    </span>
                  </div>
                  {selectedPCs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[0.86rem] text-secondary mr-1">Mark as</span>
                      <Button size="sm" variant="success" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("available")}>Available</Button>
                      <Button size="sm" variant="danger" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("unavailable")}>Unavailable</Button>
                      <Button size="sm" variant="secondary" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("under maintenance")}>Maintenance</Button>
                    </div>
                  )}
                </div>

                {pcLoading ? <Loading text="Loading PCs…" /> : pcs.length === 0 ? (
                  <Empty icon="bi-pc-display" title="No PCs in this lab" />
                ) : (
                  <>
                    <ul className="list-none m-0 p-0 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
                      {pcs.map(pc => {
                        const selected = selectedPCs.includes(pc.pc_id);
                        const st = PC_STATUS[pc.status] ?? { label: pc.status, dot: "bg-gray-400", tone: "gray" };
                        return (
                          <li key={pc.pc_id}>
                            <button
                              type="button"
                              onClick={() => togglePC(pc.pc_id)}
                              aria-pressed={selected}
                              aria-label={`PC ${pc.pc_num}, ${st.label}`}
                              className={`w-full rounded-xl p-3 text-left border-2 transition-colors hover:!scale-100 ${
                                selected
                                  ? "!border-[#4B2E83] !bg-[#F1ECFD] dark:!bg-[#4B2E83]/20"
                                  : "!border-transparent !bg-[var(--surface)] hover:!bg-[var(--surfaceHover)]"
                              }`}
                            >
                              <span className="flex items-center justify-between">
                                <i className="bi bi-pc-display text-[1.05rem] text-secondary" aria-hidden />
                                <span className={`w-4 h-4 rounded-[5px] border flex items-center justify-center ${selected ? "bg-[#4B2E83] border-[#4B2E83] text-white" : "border-gray-300 dark:border-white/20"}`} aria-hidden>
                                  {selected && <i className="bi bi-check text-[0.8rem] leading-none" />}
                                </span>
                              </span>
                              <span className="block mt-2.5 font-bold text-[13px] text-primary tabular-nums">PC {pc.pc_num}</span>
                              <span className="flex items-center gap-1.5 mt-0.5 text-[0.76rem] text-secondary">
                                <span className={`w-1.5 h-1.5 shrink-0 rounded-full ${st.dot}`} />
                                {st.label}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="flex flex-wrap gap-4 mt-5 text-[0.82rem] text-secondary">
                      {Object.values(PC_STATUS).map(s => (
                        <span key={s.label} className="inline-flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${s.dot}`} />{s.label}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === "software" && (
              <div className="px-5 pb-5">
                <div className="flex justify-end mb-4">
                  <Button variant="primary" icon="bi-plus-lg" onClick={openAdd}>Add software</Button>
                </div>
                {softwareLoading ? <Loading text="Loading software…" /> : softwareList.length === 0 ? (
                  <Empty icon="bi-box-seam" title="No software listed" text={`Add the programs installed in ${labTitle} so students know what's available.`} />
                ) : (
                  <ul className="list-none m-0 p-0 flex flex-col gap-2">
                    {softwareList.map(s => (
                      <li key={s.software_id} className="flex items-center gap-4 rounded-xl bg-[var(--surface)] px-4 py-3">
                        <span className="w-10 h-10 rounded-lg bg-card flex items-center justify-center text-secondary shrink-0"><i className="bi bi-box-seam" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="m-0 font-semibold truncate">{s.name}</p>
                          <p className="m-0 text-[0.82rem] text-secondary truncate">
                            {[s.publisher, s.version && `Version ${s.version}`].filter(Boolean).join(" · ") || "No details"}
                          </p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <Button size="sm" variant="ghost" icon="bi-pencil" onClick={() => openEdit(s)} aria-label={`Edit ${s.name}`}>Edit</Button>
                          <Button size="sm" variant="ghost" icon="bi-trash" className="hover:!text-red-600" onClick={() => setRemoving(s)} aria-label={`Remove ${s.name}`} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>
        </>
      )}

      <Modal
        open={formOpen}
        title={editing ? "Edit software" : "Add software"}
        subtitle={editing ? undefined : `Installed in ${labTitle}`}
        onClose={() => setFormOpen(false)}
        footer={<>
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={saveSoftware} disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add software"}</Button>
        </>}
      >
        <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); saveSoftware(); }}>
          <FormField label="Name">
            <input className={inputCls} placeholder="e.g. Visual Studio Code" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Version" hint="Optional">
              <input className={inputCls} placeholder="e.g. 1.85" value={form.version} onChange={e => setForm({ ...form, version: e.target.value })} />
            </FormField>
            <FormField label="Publisher" hint="Optional">
              <input className={inputCls} placeholder="e.g. Microsoft" value={form.publisher} onChange={e => setForm({ ...form, publisher: e.target.value })} />
            </FormField>
          </div>
          {formError && <p role="alert" className="m-0 text-[0.86rem] text-red-600 dark:text-red-400">{formError}</p>}
          <button type="submit" hidden />
        </form>
      </Modal>

      <Modal
        open={!!removing}
        title={`Remove ${removing?.name ?? "software"}?`}
        subtitle={`It will no longer be listed for ${labTitle}.`}
        onClose={() => setRemoving(null)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" onClick={() => setRemoving(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-trash" onClick={removeSoftware}>Remove</Button>
        </>}
      />
    </AdminPage>
  );
}
