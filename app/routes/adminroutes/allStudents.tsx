import { useEffect, useState } from "react";
import {
  AdminPage, Badge, Button, Card, CardHeader, Empty, FormField, IconAction, Loading, Modal, Pagination,
  SearchField, SelectField, StatCard, inputCls, selectCls, table, usePagination, Notice,
} from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Students | CCS Sit-In Admin" }];
}

type Student = {
  id_num: string | number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  course: string;
  level: number | string;
  sessions?: number;
  email: string;
  points?: number;
};

type StudentForm = {
  id_num: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  course: string;
  level: string;
  sessions: number;
  password: string;
  confirm: string;
};

const COURSES = ["BSIT", "BSCS", "ACT"];
const YEAR_LEVELS = ["1", "2", "3", "4"];
const DEFAULT_SESSIONS = 30;

const fullName = (s: Pick<Student, "first_name" | "middle_name" | "last_name">) =>
  [s.first_name, s.middle_name ? `${s.middle_name.charAt(0)}.` : "", s.last_name].filter(Boolean).join(" ");

/* ───────── add / edit form ───────── */
function StudentModal({ mode, student, onClose, onSaved }: {
  mode: "add" | "edit" | null;
  student: Student | null;
  onClose: () => void;
  onSaved: (s: Student) => void;
}) {
  const [form, setForm] = useState<StudentForm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!mode) return;
    setError(null);
    setForm({
      id_num: student ? String(student.id_num) : "",
      first_name: student?.first_name ?? "",
      middle_name: student?.middle_name ?? "",
      last_name: student?.last_name ?? "",
      email: student?.email ?? "",
      course: student?.course ?? "",
      level: student ? String(student.level) : "",
      sessions: student?.sessions ?? DEFAULT_SESSIONS,
      password: "",
      confirm: "",
    });
  }, [mode, student]);

  if (!mode || !form) return null;
  const set = (patch: Partial<StudentForm>) => setForm({ ...form, ...patch });

  async function submit() {
    if (!form) return;
    const missing = !form.first_name.trim() || !form.last_name.trim() || !form.email.trim() || !form.course || !form.level || (mode === "add" && (!form.id_num.trim() || !form.password));
    if (missing) {
      setError(mode === "add" ? "Fill in every field except middle name." : "Name, email, course and year are required.");
      return;
    }
    if (form.password && form.password !== form.confirm) {
      setError("The passwords don't match.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      // new accounts go through the same endpoint as student sign-up; edits use the admin update endpoint
      const res = mode === "add"
        ? await fetch(`${SERVER}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              idNum: form.id_num.trim(), firstName: form.first_name.trim(), middleName: form.middle_name.trim(),
              lastName: form.last_name.trim(), email: form.email.trim(), address: "", course: form.course,
              level: form.level, password: form.password,
            }),
          })
        : await fetch(`${SERVER}/api/students/${form.id_num}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              first_name: form.first_name.trim(), middle_name: form.middle_name.trim(), last_name: form.last_name.trim(),
              email: form.email.trim(), course: form.course, level: Number(form.level), sessions: form.sessions,
              ...(form.password ? { password: form.password } : {}),
            }),
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message);
      onSaved({
        id_num: form.id_num.trim(), first_name: form.first_name.trim(), middle_name: form.middle_name.trim(),
        last_name: form.last_name.trim(), email: form.email.trim(), course: form.course, level: form.level,
        sessions: mode === "add" ? DEFAULT_SESSIONS : form.sessions, points: student?.points ?? 0,
      });
      onClose();
    } catch (err) {
      setError((err as Error).message || "Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title={mode === "add" ? "Add student" : "Edit student"}
      subtitle={mode === "add" ? `New accounts start with ${DEFAULT_SESSIONS} sessions.` : `ID ${form.id_num}`}
      onClose={onClose}
      width="max-w-[580px]"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={submit} disabled={saving}>{saving ? "Saving…" : mode === "add" ? "Add student" : "Save changes"}</Button>
      </>}
    >
      <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); submit(); }}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormField label="First name"><input className={inputCls} value={form.first_name} onChange={e => set({ first_name: e.target.value })} autoFocus /></FormField>
          <FormField label="Middle name" hint="Optional"><input className={inputCls} value={form.middle_name} onChange={e => set({ middle_name: e.target.value })} /></FormField>
          <FormField label="Last name"><input className={inputCls} value={form.last_name} onChange={e => set({ last_name: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label="ID number">
            <input className={`${inputCls} disabled:opacity-60`} value={form.id_num} disabled={mode === "edit"} onChange={e => set({ id_num: e.target.value })} inputMode="numeric" />
          </FormField>
          <FormField label="Email"><input className={inputCls} type="email" value={form.email} onChange={e => set({ email: e.target.value })} /></FormField>
        </div>
        <div className={`grid grid-cols-1 gap-3 ${mode === "edit" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          <FormField label="Course">
            <span className="relative block">
              <select className={selectCls} value={form.course} onChange={e => set({ course: e.target.value })}>
                <option value="">Select course</option>
                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <i className="bi bi-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[0.7rem]" />
            </span>
          </FormField>
          <FormField label="Year level">
            <span className="relative block">
              <select className={selectCls} value={form.level} onChange={e => set({ level: e.target.value })}>
                <option value="">Select year</option>
                {YEAR_LEVELS.map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
              <i className="bi bi-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[0.7rem]" />
            </span>
          </FormField>
          {mode === "edit" && (
            <FormField label="Sessions left">
              <input className={inputCls} type="number" min={0} value={form.sessions} onChange={e => set({ sessions: Number(e.target.value) })} />
            </FormField>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField label={mode === "add" ? "Password" : "New password"} hint={mode === "edit" ? "Leave blank to keep the current one" : undefined}>
            <input className={inputCls} type="password" autoComplete="new-password" value={form.password} onChange={e => set({ password: e.target.value })} />
          </FormField>
          <FormField label="Confirm password">
            <input className={inputCls} type="password" autoComplete="new-password" value={form.confirm} onChange={e => set({ confirm: e.target.value })} />
          </FormField>
        </div>
        {error && <p role="alert" className="m-0 text-[0.84rem] text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

/* ───────── page ───────── */
export default function AllStudents() {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [level, setLevel] = useState("");

  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewing, setViewing] = useState<Student | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch(`${SERVER}/api/getstudents`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setStudents(Array.isArray(data.students) ? data.students : []))
      .catch(() => setStudents([]));
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = (students ?? []).filter(s =>
    (!course || s.course === course) &&
    (!level || String(s.level) === level) &&
    (!q || `${s.id_num} ${s.first_name} ${s.last_name} ${s.email}`.toLowerCase().includes(q)),
  );
  const pager = usePagination(filtered, 10);

  async function handleResetSessions() {
    setResetting(true);
    try {
      const res = await fetch(`${SERVER}/api/students/reset-sessions`, { method: "PUT", credentials: "include" });
      const data = await res.json();
      if (data.success) {
        setStudents(prev => (prev ? prev.map(s => ({ ...s, sessions: DEFAULT_SESSIONS })) : prev));
        setNotice({ tone: "ok", text: `Every student now has ${DEFAULT_SESSIONS} sessions.` });
      } else {
        setNotice({ tone: "error", text: data.message || "Couldn't reset sessions." });
      }
    } catch {
      setNotice({ tone: "error", text: "Couldn't reach the server. Try again." });
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  }

  function handleSaved(s: Student) {
    setStudents(prev => {
      if (!prev) return [s];
      const exists = prev.some(x => String(x.id_num) === String(s.id_num));
      return exists ? prev.map(x => (String(x.id_num) === String(s.id_num) ? { ...x, ...s } : x)) : [...prev, s];
    });
    setNotice({ tone: "ok", text: `${formMode === "add" ? "Added" : "Saved"} ${s.first_name} ${s.last_name}.` });
  }

  const all = students ?? [];
  const noSessions = all.filter(s => (s.sessions ?? 0) === 0).length;
  const lowSessions = all.filter(s => (s.sessions ?? 0) > 0 && (s.sessions ?? 0) <= 5).length;
  const v = (n: number) => (students ? n.toLocaleString() : "—");
  const filtering = !!(q || course || level);

  return (
    <AdminPage
      title="Students"
      subtitle="Registered student accounts, their sessions and points."
      actions={<>
        <Button icon="bi-arrow-counterclockwise" onClick={() => setConfirmReset(true)}>Reset sessions</Button>
        <Button variant="primary" icon="bi-plus-lg" onClick={() => { setEditing(null); setFormMode("add"); }}>Add student</Button>
      </>}
    >
      {notice && (
        <Notice tone={notice.tone}>{notice.text}</Notice>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        <StatCard tone="blue" icon="bi-people" label="Students" value={v(all.length)} />
        <StatCard tone="violet" icon="bi-mortarboard" label="BSIT · BSCS · ACT" value={students ? COURSES.map(c => all.filter(s => s.course === c).length).join(" · ") : "—"} />
        <StatCard tone="gold" icon="bi-hourglass-split" label="5 or fewer sessions left" value={v(lowSessions)} />
        <StatCard tone="rose" icon="bi-slash-circle" label="No sessions left" value={v(noSessions)} />
      </div>

      <Card padded={false}>
        <div className="px-[18px] py-4">
          <CardHeader
            title="All students"
            subtitle={!students ? "Loading…" : filtering ? `${filtered.length} of ${all.length} match` : `${all.length} students`}
            action={<>
              <SelectField label="Filter by course" value={course} onChange={setCourse} className="w-[140px]">
                <option value="">All courses</option>
                {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
              </SelectField>
              <SelectField label="Filter by year" value={level} onChange={setLevel} className="w-[130px]">
                <option value="">All years</option>
                {YEAR_LEVELS.map(y => <option key={y} value={y}>Year {y}</option>)}
              </SelectField>
              <SearchField value={search} onChange={setSearch} placeholder="Search ID, name or email" className="w-full sm:w-[260px]" />
            </>}
          />
        </div>

        {!students ? <Loading text="Loading students…" /> : filtered.length === 0 ? (
          <Empty icon="bi-people" title={filtering ? "No matching students" : "No students yet"} text={filtering ? "Try another name, course or year." : "Students appear here once they register."} />
        ) : (
          <>
            <div className={table.wrap}>
              <table className={`${table.table} min-w-[820px]`}>
                <thead>
                  <tr className={table.headRow}>
                    <th className={table.th}>Student</th>
                    <th className={table.th}>ID number</th>
                    <th className={table.th}>Course</th>
                    <th className={table.th}>Year</th>
                    <th className={table.th}>Sessions left</th>
                    <th className={table.th}>Points</th>
                    <th className={`${table.th} text-right`}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pager.rows.map(s => {
                    const sessions = s.sessions ?? 0;
                    return (
                      <tr key={String(s.id_num)} className={table.row}>
                        <td className={table.td}>
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-full bg-[#F1EEF6] dark:bg-[#4B2E83]/20 text-[#4B2E83] dark:text-[#C9BEE0] text-[0.74rem] font-bold flex items-center justify-center shrink-0">
                              {s.first_name?.[0]}{s.last_name?.[0]}
                            </span>
                            <span className="leading-tight min-w-0">
                              <span className="block font-medium whitespace-nowrap">{fullName(s)}</span>
                              <span className="block text-[0.78rem] text-secondary truncate max-w-[220px]">{s.email}</span>
                            </span>
                          </div>
                        </td>
                        <td className={`${table.td} tabular-nums`}>{s.id_num}</td>
                        <td className={table.td}>{s.course}</td>
                        <td className={table.td}>Year {s.level}</td>
                        <td className={table.td}>
                          <Badge tone={sessions === 0 ? "red" : sessions <= 5 ? "amber" : "gray"} dot={sessions <= 5}>{sessions} left</Badge>
                        </td>
                        <td className={`${table.td} tabular-nums`}>{s.points ?? 0}</td>
                        <td className={`${table.td} text-right whitespace-nowrap`}>
                          <IconAction icon="bi-eye" label={`View ${s.first_name} ${s.last_name}`} onClick={() => setViewing(s)} />
                          <IconAction icon="bi-pencil-square" label={`Edit ${s.first_name} ${s.last_name}`} onClick={() => { setEditing(s); setFormMode("edit"); }} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination {...pager} />
          </>
        )}
      </Card>

      <StudentModal mode={formMode} student={editing} onClose={() => setFormMode(null)} onSaved={handleSaved} />

      <Modal
        open={!!viewing}
        title={viewing ? fullName(viewing) : ""}
        subtitle={viewing ? `ID ${viewing.id_num}` : undefined}
        onClose={() => setViewing(null)}
        footer={<>
          <Button variant="ghost" onClick={() => setViewing(null)}>Close</Button>
          <Button icon="bi-pencil-square" onClick={() => { setEditing(viewing); setViewing(null); setFormMode("edit"); }}>Edit</Button>
        </>}
      >
        {viewing && (
          <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 text-[0.88rem]">
            {[
              ["Course", viewing.course],
              ["Year level", `Year ${viewing.level}`],
              ["Sessions left", viewing.sessions ?? 0],
              ["Points", viewing.points ?? 0],
            ].map(([k, val]) => (
              <div key={k as string}>
                <dt className="text-[0.78rem] text-secondary">{k}</dt>
                <dd className="m-0 font-medium">{val}</dd>
              </div>
            ))}
            <div className="col-span-2">
              <dt className="text-[0.78rem] text-secondary">Email</dt>
              <dd className="m-0 font-medium break-all">{viewing.email}</dd>
            </div>
          </dl>
        )}
      </Modal>

      <Modal
        open={confirmReset}
        title="Reset everyone's sessions?"
        subtitle={`All ${all.length} students will go back to ${DEFAULT_SESSIONS} sessions. This can't be undone.`}
        onClose={() => setConfirmReset(false)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button variant="primary" disabled={resetting} onClick={handleResetSessions}>{resetting ? "Resetting…" : `Reset to ${DEFAULT_SESSIONS}`}</Button>
        </>}
      />
    </AdminPage>
  );
}
