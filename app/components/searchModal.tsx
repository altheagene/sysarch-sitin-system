/* "Start a sit-in": find a student by ID, then assign a purpose, lab and free PC.
   Same endpoints as before (/api/searchstudent, /api/createsitin); styled with the admin kit. */
import { useEffect, useRef, useState } from "react";
import { Button, FormField, Modal, Notice, inputCls, labName, selectCls } from "~/components/admin/ui";
import SERVER from "../config";

type Student = { id_num: string | number; first_name: string; last_name: string; course?: string; level?: number | string; sessions?: number; photo_path?: string };
type Lab = { lab_id: number; lab_room: string };
type PC = { pc_id: number; pc_num: number; status: string };

const PURPOSES = ["C Programming", "Java Programming", "Python Programming", "C# Programming"];

function Select({ value, onChange, disabled, children, label }: { value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode; label: string }) {
  return (
    <FormField label={label}>
      <span className="relative block">
        <select className={`${selectCls} disabled:opacity-50`} value={value} disabled={disabled} onChange={e => onChange(e.target.value)}>{children}</select>
        <i className="bi bi-chevron-down absolute right-2.5 top-1/2 -translate-y-1/2 text-tertiary pointer-events-none text-[0.65rem]" />
      </span>
    </FormField>
  );
}

export default function SearchModal({ show, close, onCreated }: { show: boolean; close: () => void; onCreated?: () => void }) {
  const [id, setId] = useState("");
  const [student, setStudent] = useState<Student | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [purpose, setPurpose] = useState("");
  const [lab, setLab] = useState("");
  const [pc, setPc] = useState("");
  const [labs, setLabs] = useState<Lab[]>([]);
  const [pcs, setPcs] = useState<PC[]>([]);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!show) return;
    setTimeout(() => inputRef.current?.focus(), 50);
    fetch(`${SERVER}/api/laboratories`)
      .then(res => res.json())
      .then(data => setLabs(Array.isArray(data) ? data : []))
      .catch(() => setLabs([]));
    return () => {
      setId(""); setStudent(null); setError(""); setPurpose(""); setLab(""); setPc(""); setDone("");
    };
  }, [show]);

  useEffect(() => {
    setPc("");
    setPcs([]);
    if (!lab) return;
    fetch(`${SERVER}/api/pcs/${lab}`)
      .then(res => res.json())
      .then(data => setPcs(data.pcs || []))
      .catch(() => setPcs([]));
  }, [lab]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!id.trim()) return;
    setSearching(true);
    setError("");
    setStudent(null);
    setDone("");
    try {
      const res = await fetch(`${SERVER}/api/searchstudent`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_num: id.trim() }),
      });
      const data = await res.json();
      if (res.ok) setStudent(data);
      else setError(data.message === "Student not found" ? `No student with ID ${id.trim()}.` : data.message || "Search failed.");
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setSearching(false);
    }
  }

  const freePCs = pcs.filter(p => p.status === "available");
  const noSessions = !!student && (student.sessions ?? 0) <= 0;
  const ready = !!student && !!purpose && !!lab && !!pc && !noSessions;

  async function startSitIn() {
    if (!student || !ready) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${SERVER}/api/createsitin`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_num: student.id_num, purpose, lab_id: Number(lab), pc_id: Number(pc), session: "Morning", status: "Active" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      const pcNum = pcs.find(p => String(p.pc_id) === pc)?.pc_num;
      const room = labs.find(l => String(l.lab_id) === lab)?.lab_room ?? "";
      setDone(`${student.first_name} ${student.last_name} is now in ${labName(room)}, PC ${pcNum}.`);
      setStudent(null); setId(""); setPurpose(""); setLab(""); setPc("");
      onCreated?.();
      inputRef.current?.focus();
    } catch (err) {
      setError((err as Error).message || "Couldn't start the sit-in.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={show}
      title="Start a sit-in"
      subtitle="Find the student by ID number, then assign a lab and PC."
      onClose={close}
      width="max-w-[500px]"
      footer={<>
        <Button variant="ghost" onClick={close}>{done ? "Done" : "Cancel"}</Button>
        {student && <Button variant="primary" icon="bi-box-arrow-in-right" disabled={!ready || saving} onClick={startSitIn}>{saving ? "Starting…" : "Start sit-in"}</Button>}
      </>}
    >
      <div className="flex flex-col gap-4">
        {done && <Notice tone="ok">{done}</Notice>}

        <form onSubmit={search} className="flex gap-2">
          <div className="relative flex-1">
            <i className="bi bi-search absolute left-2.5 top-1/2 -translate-y-1/2 text-tertiary text-[0.8rem] pointer-events-none" />
            <input ref={inputRef} value={id} onChange={e => setId(e.target.value)} inputMode="numeric" aria-label="Student ID number" placeholder="Student ID number" className={`${inputCls} pl-8`} />
          </div>
          <Button type="submit" variant={student ? "secondary" : "primary"} disabled={searching || !id.trim()}>{searching ? "Searching…" : "Find"}</Button>
        </form>

        {error && <Notice tone="error">{error}</Notice>}

        {student && (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-default p-3">
              {student.photo_path
                ? <img src={`${SERVER}/static/${student.photo_path}`} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                : <span className="w-10 h-10 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-xs font-bold flex items-center justify-center shrink-0">{student.first_name?.[0]}{student.last_name?.[0]}</span>}
              <div className="min-w-0 flex-1 leading-tight">
                <p className="m-0 text-[13.5px] font-bold truncate">{student.first_name} {student.last_name}</p>
                <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">{student.id_num}{student.course ? ` · ${student.course}` : ""}{student.level ? ` · Year ${student.level}` : ""}</p>
              </div>
              <div className="text-right leading-tight shrink-0">
                <p className={`m-0 text-[15px] font-extrabold tabular-nums ${noSessions ? "text-[#C0392F]" : ""}`}>{student.sessions ?? 0}</p>
                <p className="m-0 text-[10.5px] text-tertiary">sessions left</p>
              </div>
            </div>

            {noSessions ? (
              <Notice tone="error">This student has no sessions left, so a sit-in can't be started.</Notice>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Select label="Purpose" value={purpose} onChange={setPurpose}>
                  <option value="">Select</option>
                  {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
                </Select>
                <Select label="Lab" value={lab} onChange={setLab}>
                  <option value="">Select</option>
                  {labs.map(l => <option key={l.lab_id} value={String(l.lab_id)}>{labName(l.lab_room)}</option>)}
                </Select>
                <Select label={lab ? `PC (${freePCs.length} free)` : "PC"} value={pc} onChange={setPc} disabled={!lab || freePCs.length === 0}>
                  <option value="">{lab && freePCs.length === 0 ? "None free" : "Select"}</option>
                  {freePCs.map(p => <option key={p.pc_id} value={String(p.pc_id)}>PC {p.pc_num}</option>)}
                </Select>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
