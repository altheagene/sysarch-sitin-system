import { useEffect, useState } from "react";
import { DotGrid } from "~/components/admin/dots";
import { FilterChip } from "~/components/admin/metric";
import { AdminPage, Button, Card, Empty, FormField, IconAction, Modal, Notice, SearchField, heading, inputCls, labName } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Laboratories | CCS Sit-In Admin" }];
}

type Software = { software_id: number; name: string; version: string; publisher: string };
type Lab = { lab_id: number; lab_room: string };
type PC = { pc_id: number; pc_num: number; status: string; lab_id: number };
type Active = { sit_in_id: number; first_name: string; last_name: string; lab_room: string; pc_num: number | string; status: string };

type State = "inUse" | "free" | "maintenance" | "unavailable";
type Section = "pcs" | "software";

/* the database has both "maintenance" and "under maintenance"; treat them as one */
const baseState = (status: string): Exclude<State, "inUse"> =>
  status === "available" ? "free" : /maintenance/i.test(status) ? "maintenance" : "unavailable";

const STATE: Record<State, { label: string; color?: string; tile: string }> = {
  inUse: { label: "In use", color: "var(--accent)", tile: "!bg-[var(--accent)] !text-white dark:!text-[#17132B]" },
  free: { label: "Free", tile: "!bg-[var(--surface)] !text-secondary" },
  maintenance: { label: "Maintenance", color: "#C4A13A", tile: "!bg-[var(--goldPale)] !text-[var(--goldInk)]" },
  unavailable: { label: "Unavailable", color: "#B4443A", tile: "!bg-[#F7E4E2] !text-[#B4443A] dark:!bg-[#B4443A]/20 dark:!text-[#F29A92]" },
};

type SoftwareForm = { name: string; version: string; publisher: string };
const EMPTY_FORM: SoftwareForm = { name: "", version: "", publisher: "" };

export default function SoftwareManagement() {
  const [labs, setLabs] = useState<(Lab & { pcs: PC[] })[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState<Active[]>([]);
  const [selectedLab, setSelectedLab] = useState<number | null>(null);
  const [section, setSection] = useState<Section>("pcs");
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const [selectedPCs, setSelectedPCs] = useState<number[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const [softwareList, setSoftwareList] = useState<Software[]>([]);
  const [softwareLoading, setSoftwareLoading] = useState(false);
  const [softwareQuery, setSoftwareQuery] = useState("");

  // one modal handles both adding and editing software
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Software | null>(null);
  const [form, setForm] = useState<SoftwareForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Software | null>(null);

  useEffect(() => {
    const getJson = (path: string, auth = false) =>
      fetch(`${SERVER}${path}`, auth ? { credentials: "include" } : undefined).then(res => (res.ok ? res.json() : null)).catch(() => null);

    Promise.all([
      getJson("/api/laboratories").then(async (d: Lab[] | null) => {
        const list = Array.isArray(d) ? d : [];
        const withPcs = await Promise.all(list.map(async l => ({
          ...l,
          pcs: (((await getJson(`/api/pcs/${l.lab_id}`))?.pcs ?? []) as PC[]).sort((a, b) => a.pc_num - b.pc_num),
        })));
        setLabs(withPcs);
        if (withPcs.length) setSelectedLab(id => id ?? withPcs[0].lab_id);
      }),
      // PCs are not marked busy when a sit-in starts, so "in use" comes from active sit-ins
      getJson("/api/getsitinrecords", true).then(d => setActive(((d?.records ?? []) as Active[]).filter(r => r.status === "Active"))),
    ]).finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!selectedLab) return;
    setSelectedPCs([]);
    setSoftwareQuery("");
    setSoftwareLoading(true);
    fetch(`${SERVER}/api/software/${selectedLab}`)
      .then(res => res.json())
      .then(data => setSoftwareList(data.software || []))
      .catch(() => setSoftwareList([]))
      .finally(() => setSoftwareLoading(false));
  }, [selectedLab]);

  /* ───── derived ───── */
  const whoIsOn = (l: Lab, pc: PC) => active.find(a => a.lab_room === l.lab_room && String(a.pc_num) === String(pc.pc_num));
  const stateOf = (l: Lab, pc: PC): State => (whoIsOn(l, pc) ? "inUse" : baseState(pc.status));
  const countStates = (l: Lab & { pcs: PC[] }) => {
    const c: Record<State, number> = { inUse: 0, free: 0, maintenance: 0, unavailable: 0 };
    l.pcs.forEach(pc => c[stateOf(l, pc)]++);
    return c;
  };

  const lab = labs.find(l => l.lab_id === selectedLab);
  const labTitle = labName(lab?.lab_room);
  const counts = lab ? countStates(lab) : null;

  /* ───── PCs ───── */
  const togglePC = (id: number) => setSelectedPCs(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  const selectWhere = (pred: (pc: PC) => boolean) => lab && setSelectedPCs(lab.pcs.filter(pred).map(pc => pc.pc_id));

  async function bulkUpdatePCs(status: string, label: string) {
    if (!lab || selectedPCs.length === 0) return;
    setBulkUpdating(true);
    setNotice(null);
    const ids = selectedPCs;
    try {
      const res = await fetch(`${SERVER}/api/pcs/bulk-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pc_ids: ids, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message);
      setLabs(prev => prev.map(l => (l.lab_id !== lab.lab_id ? l : { ...l, pcs: l.pcs.map(pc => (ids.includes(pc.pc_id) ? { ...pc, status } : pc)) })));
      setSelectedPCs([]);
      setNotice({ tone: "ok", text: `Marked ${ids.length} ${ids.length === 1 ? "PC" : "PCs"} in ${labTitle} as ${label.toLowerCase()}.` });
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't update the PCs. Try again." });
    } finally {
      setBulkUpdating(false);
    }
  }

  /* ───── software ───── */
  function openForm(s: Software | null) {
    setEditing(s);
    setForm(s ? { name: s.name || "", version: s.version || "", publisher: s.publisher || "" } : EMPTY_FORM);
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
      const data = await res.json().catch(() => ({}));
      if (!data.success) throw new Error(data.message);
      if (editing) setSoftwareList(prev => prev.map(s => (s.software_id === editing.software_id ? { ...s, ...form } : s)));
      else setSoftwareList(prev => [...prev, data.software]);
      setNotice({ tone: "ok", text: `${editing ? "Saved" : "Added"} ${form.name.trim()} for ${labTitle}.` });
      setFormOpen(false);
    } catch (err) {
      setFormError((err as Error).message || "Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function removeSoftware() {
    if (!removing) return;
    const s = removing;
    try {
      const res = await fetch(`${SERVER}/api/software/${s.software_id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!data.success) throw new Error(data.message);
      setSoftwareList(prev => prev.filter(x => x.software_id !== s.software_id));
      setNotice({ tone: "ok", text: `Removed ${s.name} from ${labTitle}.` });
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || `Couldn't remove ${s.name}.` });
    } finally {
      setRemoving(null);
    }
  }

  const sq = softwareQuery.trim().toLowerCase();
  const shownSoftware = softwareList.filter(s => !sq || `${s.name} ${s.publisher} ${s.version}`.toLowerCase().includes(sq));
  const totals = labs.reduce((t, l) => {
    const c = countStates(l);
    return { pcs: t.pcs + l.pcs.length, free: t.free + c.free, inUse: t.inUse + c.inUse };
  }, { pcs: 0, free: 0, inUse: 0 });

  return (
    <AdminPage
      title="Laboratories"
      subtitle={loaded && labs.length ? `${labs.length} labs · ${totals.pcs} PCs · ${totals.free} free and ${totals.inUse} in use right now` : "PC availability and installed software for each lab."}
    >
      {!loaded ? <Card><Empty icon="bi-building" title="Loading laboratories…" /></Card> : labs.length === 0 ? (
        <Card><Empty icon="bi-building" title="No laboratories found" /></Card>
      ) : (
        <>
          {/* ───── lab picker ───── */}
          <div role="tablist" aria-label="Laboratory" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {labs.map(l => {
              const c = countStates(l);
              const on = l.lab_id === selectedLab;
              return (
                <button
                  key={l.lab_id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setSelectedLab(l.lab_id)}
                  className={`text-left rounded-xl border p-3.5 transition-colors hover:!scale-100 ${
                    on ? "!bg-[var(--card)] !border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)]" : "!bg-[var(--card)] !border-[var(--borderColor)] hover:!border-[var(--borderStrong)]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className={`${heading} text-[14px] font-semibold text-primary whitespace-nowrap`}>{labName(l.lab_room)}</span>
                    <span className="text-[11.5px] text-tertiary tabular-nums whitespace-nowrap">{l.pcs.length} PCs</span>
                  </span>
                  <span className={`${heading} block mt-2 text-[22px] font-semibold leading-none tabular-nums text-primary`}>
                    {c.free}<span className="ml-1 text-[11.5px] font-medium text-tertiary">free</span>
                  </span>
                  <span className="block mt-1 md:mb-3 text-[11.5px] text-tertiary">
                    {c.inUse} in use{c.maintenance + c.unavailable ? ` · ${c.maintenance + c.unavailable} out` : ""}
                  </span>
                  <span className="hidden md:block">
                  <DotGrid
                    label={`${labName(l.lab_room)}: ${c.free} free, ${c.inUse} in use`}
                    dots={l.pcs.map(pc => ({ key: pc.pc_id, color: STATE[stateOf(l, pc)].color, title: `PC ${pc.pc_num}` }))}
                  />
                  </span>
                </button>
              );
            })}
          </div>

          {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

          {lab && counts && (
            <Card padded={false}>
              <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
                <div className="min-w-0">
                  <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{labTitle}</h2>
                  <ul className="list-none m-0 mt-1.5 p-0 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] font-medium text-secondary">
                    {(Object.keys(STATE) as State[]).map(k => (
                      <li key={k} className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${STATE[k].color ? "" : "bg-[#E7E5EE] dark:bg-white/[0.12]"}`} style={STATE[k].color ? { background: STATE[k].color } : undefined} />
                        {STATE[k].label} <span className="text-tertiary tabular-nums">{counts[k]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div role="tablist" aria-label="Section" className="flex gap-1.5">
                  <FilterChip label="PCs" count={lab.pcs.length} active={section === "pcs"} onClick={() => setSection("pcs")} />
                  <FilterChip label="Software" count={softwareLoading ? undefined : softwareList.length} active={section === "software"} onClick={() => setSection("software")} />
                </div>
              </div>

              {section === "pcs" ? (
                <div className="px-[18px] pb-[18px]">
                  {/* selection toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 mb-3 border-y border-default min-h-[52px]">
                    {selectedPCs.length === 0 ? (
                      <>
                        <span className="text-[12.5px] text-tertiary">Click PCs to select them, then set a status.</span>
                        <span className="flex flex-wrap gap-1.5">
                          <Button size="sm" variant="ghost" onClick={() => selectWhere(() => true)}>Select all</Button>
                          <Button size="sm" variant="ghost" onClick={() => selectWhere(pc => baseState(pc.status) !== "free")}>Select out of service</Button>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex items-center gap-2 text-[12.5px]">
                          <strong className="tabular-nums">{selectedPCs.length} selected</strong>
                          <Button size="sm" variant="ghost" onClick={() => setSelectedPCs([])}>Clear</Button>
                        </span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12px] text-tertiary mr-1">Mark as</span>
                          <Button size="sm" variant="secondary" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("available", "Available")}>Available</Button>
                          <Button size="sm" variant="secondary" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("under maintenance", "Maintenance")}>Maintenance</Button>
                          <Button size="sm" variant="danger" disabled={bulkUpdating} onClick={() => bulkUpdatePCs("unavailable", "Unavailable")}>Unavailable</Button>
                        </span>
                      </>
                    )}
                  </div>

                  {lab.pcs.length === 0 ? <Empty icon="bi-pc-display" title="No PCs in this lab" /> : (
                    <ul className="list-none m-0 p-0 grid grid-cols-5 sm:grid-cols-10 gap-2 max-w-[720px]">
                      {lab.pcs.map(pc => {
                        const st = stateOf(lab, pc);
                        const who = whoIsOn(lab, pc);
                        const selected = selectedPCs.includes(pc.pc_id);
                        const desc = who ? `in use by ${who.first_name} ${who.last_name}` : STATE[st].label.toLowerCase();
                        return (
                          <li key={pc.pc_id}>
                            <button
                              type="button"
                              onClick={() => togglePC(pc.pc_id)}
                              aria-pressed={selected}
                              aria-label={`PC ${pc.pc_num}, ${desc}`}
                              title={`PC ${pc.pc_num}: ${desc}`}
                              className={`relative w-full h-[50px] rounded-lg border-0 flex flex-col items-center justify-center leading-none transition-shadow hover:!scale-100 ${STATE[st].tile} ${
                                selected ? "ring-2 ring-offset-2 ring-[var(--accent)] ring-offset-[var(--card)]" : "hover:ring-1 hover:ring-[var(--borderStrong)]"
                              }`}
                            >
                              <span className="text-[13px] font-bold tabular-nums">{pc.pc_num}</span>
                              {who && <span className="mt-1 text-[9.5px] font-semibold opacity-90">{`${who.first_name[0] ?? ""}${who.last_name[0] ?? ""}`.toUpperCase()}</span>}
                              {selected && <i className="bi bi-check-circle-fill absolute top-1 right-1 text-[0.7rem] text-[var(--accent)]" aria-hidden />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {counts.inUse > 0 && <p className="m-0 mt-3 text-[11.5px] text-tertiary">Purple PCs have a student sitting in. Hover to see who.</p>}
                </div>
              ) : (
                <div className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-[18px] py-2.5 border-y border-default">
                    <SearchField value={softwareQuery} onChange={setSoftwareQuery} placeholder="Search software" className="w-full sm:w-[240px]" />
                    <Button variant="primary" size="sm" icon="bi-plus-lg" onClick={() => openForm(null)}>Add software</Button>
                  </div>
                  {softwareLoading ? <Empty icon="bi-box-seam" title="Loading software…" /> : shownSoftware.length === 0 ? (
                    <Empty
                      icon="bi-box-seam"
                      title={sq ? "No matching software" : "No software listed"}
                      text={sq ? "Try another name or publisher." : `Add the programs installed in ${labTitle} so students know what's available.`}
                    />
                  ) : (
                    <ul className="list-none m-0 p-0">
                      {shownSoftware.map(s => (
                        <li key={s.software_id} className="flex items-center gap-3 px-[18px] py-2.5 border-b last:border-0 border-default">
                          <span className="w-8 h-8 rounded-md bg-[var(--accentPale)] text-[var(--accent)] flex items-center justify-center shrink-0"><i className="bi bi-box-seam text-[0.85rem]" /></span>
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block text-[13px] font-semibold truncate">{s.name}</span>
                            <span className="block text-[11.5px] text-tertiary truncate">
                              {[s.publisher, s.version && `Version ${s.version}`].filter(Boolean).join(" · ") || "No details"}
                            </span>
                          </span>
                          <IconAction icon="bi-pencil" label={`Edit ${s.name}`} onClick={() => openForm(s)} />
                          <IconAction icon="bi-trash3" tone="danger" label={`Remove ${s.name}`} onClick={() => setRemoving(s)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Card>
          )}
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
