import { useEffect, useState } from "react";
import { DotSpark } from "~/components/admin/dots";
import { FilterChip, Metric } from "~/components/admin/metric";
import {
  AdminPage, Button, Card, Empty, FormField, Modal, Notice, Pagination,
  SearchField, SelectField, fmtDate, fmtTime, heading, inputCls, labName, parseDate, selectCls, table, usePagination,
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
  photo_path?: string | null;
};
type Visit = { sit_in_id: number; id_num: string | number; purpose: string; lab_room: string; pc_num?: number; status: string; created_at: string; ended_at?: string | null };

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
type SessionFilter = "" | "low" | "none";
type Sort = "name" | "sessions" | "points" | "visits" | "recent";

const initials = (s: Student) => `${s.first_name?.[0] ?? ""}${s.last_name?.[0] ?? ""}`.toUpperCase();

function Avatar({ s, size = "w-7 h-7 text-[10.5px]" }: { s: Student; size?: string }) {
  return s.photo_path
    ? <img src={`${SERVER}/static/${s.photo_path}`} alt="" className={`${size} rounded-full object-cover shrink-0`} />
    : <span className={`${size} rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] font-bold flex items-center justify-center shrink-0`}>{initials(s)}</span>;
}

/* sessions left as a number with a thin bar out of the default allowance */
function SessionMeter({ n }: { n: number }) {
  const pct = Math.min(100, Math.round((n / DEFAULT_SESSIONS) * 100));
  const color = n === 0 ? "#B4443A" : n <= 5 ? "#C4A13A" : "var(--accent)";
  return (
    <span className="flex items-center gap-2.5 min-w-[110px]">
      <span className={`w-6 text-right font-semibold tabular-nums ${n === 0 ? "text-[#B4443A] dark:text-[#F29A92]" : n <= 5 ? "text-[var(--goldInk)]" : ""}`}>{n}</span>
      <span className="flex-1 h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
        <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </span>
    </span>
  );
}

export default function AllStudents() {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [now, setNow] = useState<Date | null>(null);

  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [level, setLevel] = useState("");
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>("");
  const [sort, setSort] = useState<Sort>("name");

  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewing, setViewing] = useState<Student | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    setNow(new Date());
    fetch(`${SERVER}/api/getstudents`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setStudents(Array.isArray(data.students) ? data.students : []))
      .catch(() => setStudents([]));
    fetch(`${SERVER}/api/getsitinrecords`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setVisits(Array.isArray(data.records) ? data.records : []))
      .catch(() => setVisits([]));
  }, []);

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

  /* ───── derived ───── */
  const all = students ?? [];
  const byStudent = new Map<string, Visit[]>();
  visits.forEach(v => {
    const k = String(v.id_num);
    byStudent.set(k, [...(byStudent.get(k) ?? []), v]);
  });
  const visitsOf = (s: Student) => byStudent.get(String(s.id_num)) ?? [];
  const lastVisit = (s: Student) => visitsOf(s).reduce<string | null>((m, v) => (!m || v.created_at > m ? v.created_at : m), null);

  const sessionsOf = (s: Student) => s.sessions ?? 0;
  const noSessions = all.filter(s => sessionsOf(s) === 0).length;
  const lowSessions = all.filter(s => sessionsOf(s) > 0 && sessionsOf(s) <= 5).length;
  const sessionBuckets = [0, 5, 10, 15, 20, 25, 30].map((hi, i, arr) =>
    all.filter(s => (i === 0 ? sessionsOf(s) === 0 : sessionsOf(s) > arr[i - 1] && sessionsOf(s) <= hi)).length,
  );

  const daysSince = (s: string) => (now ? (now.getTime() - parseDate(s).getTime()) / 86_400_000 : Infinity);
  const active30 = new Set(visits.filter(v => daysSince(v.created_at) < 30).map(v => String(v.id_num))).size;
  const weekly = now
    ? Array.from({ length: 8 }, (_, w) => new Set(visits.filter(v => {
        const d = daysSince(v.created_at);
        return d >= (7 - w) * 7 && d < (8 - w) * 7;
      }).map(v => String(v.id_num))).size)
    : [];

  const totalPoints = all.reduce((n, s) => n + (s.points ?? 0), 0);
  const topPoints = [...all].sort((a, b) => (b.points ?? 0) - (a.points ?? 0))[0];

  const q = search.trim().toLowerCase();
  const inScope = all.filter(s =>
    (!level || String(s.level) === level) &&
    (!sessionFilter || (sessionFilter === "none" ? sessionsOf(s) === 0 : sessionsOf(s) <= 5)) &&
    (!q || `${s.id_num} ${s.first_name} ${s.last_name} ${s.email}`.toLowerCase().includes(q)),
  );
  const courses = [...new Set([...COURSES, ...all.map(s => s.course).filter(Boolean)])];
  const countCourse = (c: string) => (c ? inScope.filter(s => s.course === c).length : inScope.length);
  const filtered = inScope
    .filter(s => !course || s.course === course)
    .sort((a, b) => {
      if (sort === "sessions") return sessionsOf(a) - sessionsOf(b);
      if (sort === "points") return (b.points ?? 0) - (a.points ?? 0);
      if (sort === "visits") return visitsOf(b).length - visitsOf(a).length;
      if (sort === "recent") return (lastVisit(b) ?? "").localeCompare(lastVisit(a) ?? "");
      return `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`);
    });
  const pager = usePagination(filtered, 10);
  const filtering = !!(q || course || level || sessionFilter);
  const v = (n: number) => (students ? n.toLocaleString() : "—");

  const recentVisits = viewing ? [...visitsOf(viewing)].sort((a, b) => b.created_at.localeCompare(a.created_at)) : [];

  return (
    <AdminPage
      title="Students"
      subtitle="Registered student accounts, their sessions and points."
      actions={<>
        <Button icon="bi-arrow-counterclockwise" onClick={() => setConfirmReset(true)}>Reset sessions</Button>
        <Button variant="primary" icon="bi-plus-lg" onClick={() => { setEditing(null); setFormMode("add"); }}>Add student</Button>
      </>}
    >
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-people" chip="violet" title="Students"
          value={v(all.length)}
          delta={students ? <span className="text-tertiary">{active30} sat in during the last 30 days</span> : null}
          spark={<DotSpark values={weekly} color="var(--accent)" label="Students who sat in each week, last 8 weeks" />}
        />
        <Metric
          icon="bi-hourglass-split" chip="gold" title="Low on sessions"
          value={v(lowSessions + noSessions)}
          delta={students ? <span className="text-tertiary">{noSessions ? `${noSessions} with none left` : "Everyone can still sit in"}</span> : null}
          spark={<DotSpark values={sessionBuckets} color="#C4A13A" label="Students by sessions left: none, up to 5, up to 10, and so on up to 30" />}
        />
        <Metric
          icon="bi-star" chip="green" title="Points awarded"
          value={v(totalPoints)}
          delta={students ? <span className="text-tertiary">{topPoints && (topPoints.points ?? 0) > 0 ? `Most: ${topPoints.first_name} ${topPoints.last_name} (${topPoints.points})` : "None given yet"}</span> : null}
        />
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
          <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>
            All students <span className="ml-1 text-tertiary font-medium">{students ? filtered.length.toLocaleString() : ""}</span>
          </h2>
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <SelectField label="Filter by year" value={level} onChange={setLevel} className="w-[calc(50%-4px)] sm:w-[115px]">
              <option value="">All years</option>
              {YEAR_LEVELS.map(y => <option key={y} value={y}>Year {y}</option>)}
            </SelectField>
            <SelectField label="Filter by sessions left" value={sessionFilter} onChange={val => setSessionFilter(val as SessionFilter)} className="w-[calc(50%-4px)] sm:w-[150px]">
              <option value="">Any sessions</option>
              <option value="low">5 or fewer left</option>
              <option value="none">None left</option>
            </SelectField>
            <SelectField label="Sort by" value={sort} onChange={val => setSort(val as Sort)} className="w-full sm:w-[170px]">
              <option value="name">Sort: Name</option>
              <option value="sessions">Sort: Fewest sessions</option>
              <option value="points">Sort: Most points</option>
              <option value="visits">Sort: Most sit-ins</option>
              <option value="recent">Sort: Last visit</option>
            </SelectField>
            <SearchField value={search} onChange={setSearch} placeholder="Search ID, name or email" className="w-full sm:w-[220px]" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-[18px] pb-3.5">
          <div role="tablist" aria-label="Filter by course" className="admin-scroll flex gap-1.5 overflow-x-auto">
            <FilterChip label="All courses" count={students ? countCourse("") : undefined} active={!course} onClick={() => setCourse("")} />
            {courses.map(c => <FilterChip key={c} label={c} count={students ? countCourse(c) : undefined} active={course === c} onClick={() => setCourse(c)} />)}
          </div>
          {filtering && (
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => { setSearch(""); setCourse(""); setLevel(""); setSessionFilter(""); }}>Clear filters</Button>
          )}
        </div>

        {pager.rows.length ? (
          <div className={table.wrap}>
            <table className={`${table.table} min-w-[780px]`}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Course · Year", "Sessions left", "Sit-ins", "Points", "Last visit", ""].map((h, i) => <th key={i} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {pager.rows.map(s => {
                  const last = lastVisit(s);
                  return (
                    <tr key={String(s.id_num)} className={`${table.row} cursor-pointer`} onClick={() => setViewing(s)}>
                      <td className={table.td}>
                        <span className="flex items-center gap-2.5">
                          <Avatar s={s} />
                          <span className="leading-tight min-w-0">
                            <span className="block font-semibold whitespace-nowrap">{fullName(s)}</span>
                            <span className="block text-[11.5px] text-tertiary tabular-nums truncate max-w-[220px]">{s.id_num} · {s.email}</span>
                          </span>
                        </span>
                      </td>
                      <td className={`${table.td} whitespace-nowrap`}>{s.course}<span className="text-tertiary"> · Year {s.level}</span></td>
                      <td className={table.td}><SessionMeter n={sessionsOf(s)} /></td>
                      <td className={`${table.td} tabular-nums`}>{visitsOf(s).length}</td>
                      <td className={`${table.td} tabular-nums`}>{s.points ?? 0}</td>
                      <td className={`${table.td} whitespace-nowrap text-secondary`}>{last ? fmtDate(last) : <span className="text-tertiary">Never</span>}</td>
                      <td className={`${table.td} text-right whitespace-nowrap`} onClick={e => e.stopPropagation()}>
                        <Button size="sm" variant="ghost" icon="bi-pencil-square" onClick={() => { setEditing(s); setFormMode("edit"); }} aria-label={`Edit ${s.first_name} ${s.last_name}`}>Edit</Button>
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
              icon="bi-people"
              title={!students ? "Loading…" : filtering ? "No matching students" : "No students yet"}
              text={!students ? undefined : filtering ? "Try another name, course or year, or clear the filters." : "Students appear here once they register."}
            />
          </div>
        )}
        {filtered.length > 0 && <Pagination {...pager} />}
      </Card>

      <StudentModal mode={formMode} student={editing} onClose={() => setFormMode(null)} onSaved={handleSaved} />

      {/* profile */}
      <Modal
        open={!!viewing}
        title="Student profile"
        onClose={() => setViewing(null)}
        width="max-w-[500px]"
        footer={<>
          <Button variant="ghost" onClick={() => setViewing(null)}>Close</Button>
          <Button icon="bi-pencil-square" onClick={() => { setEditing(viewing); setViewing(null); setFormMode("edit"); }}>Edit</Button>
        </>}
      >
        {viewing && (
          <div className="flex flex-col gap-4 text-[13px]">
            <div className="flex items-center gap-3">
              <Avatar s={viewing} size="w-11 h-11 text-xs" />
              <span className="min-w-0 leading-tight">
                <span className="block text-[15px] font-bold truncate">{fullName(viewing)}</span>
                <span className="block mt-0.5 text-[11.5px] text-tertiary truncate">{viewing.id_num} · {viewing.course} · Year {viewing.level}</span>
                <span className="block mt-0.5 text-[11.5px] text-tertiary break-all">{viewing.email}</span>
              </span>
            </div>

            <div className="grid grid-cols-3 rounded-lg border border-default">
              {([
                ["Sessions left", sessionsOf(viewing)],
                ["Sit-ins", visitsOf(viewing).length],
                ["Points", viewing.points ?? 0],
              ] as const).map(([k, val], i) => (
                <div key={k} className={`px-3 py-2.5 ${i ? "border-l border-default" : ""}`}>
                  <p className={`${heading} m-0 text-[18px] font-semibold tabular-nums`}>{val}</p>
                  <p className="m-0 text-[11px] text-tertiary">{k}</p>
                </div>
              ))}
            </div>
            {sessionsOf(viewing) === 0 ? (
              <Notice tone="error">No sessions left, so they can't start a sit-in until sessions are reset.</Notice>
            ) : sessionsOf(viewing) <= 5 && (
              <p className="m-0 flex items-center gap-2 rounded-lg bg-[var(--goldPale)] px-3 py-2 text-[12.5px] font-semibold text-[var(--goldInk)]">
                <i className="bi bi-hourglass-split" />Only {sessionsOf(viewing)} {sessionsOf(viewing) === 1 ? "session" : "sessions"} left.
              </p>
            )}

            <div>
              <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-tertiary">Recent sit-ins</p>
              {recentVisits.length ? (
                <ul className="list-none m-0 p-0 rounded-lg border border-default">
                  {recentVisits.slice(0, 5).map(r => (
                    <li key={r.sit_in_id} className="flex items-center justify-between gap-3 px-3 py-2 border-b last:border-0 border-default">
                      <span className="min-w-0 leading-tight">
                        <span className="block font-semibold truncate">{r.purpose}</span>
                        <span className="block text-[11.5px] text-tertiary">{labName(r.lab_room)}{r.pc_num ? ` · PC ${r.pc_num}` : ""}</span>
                      </span>
                      <span className="text-right leading-tight shrink-0">
                        <span className="block tabular-nums">{fmtDate(r.created_at)}</span>
                        <span className="block text-[11.5px] text-tertiary">{r.status === "Active" ? "In lab now" : fmtTime(r.created_at)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <p className="m-0 text-tertiary">No sit-ins yet.</p>}
              {recentVisits.length > 5 && <p className="m-0 mt-1.5 text-[11.5px] text-tertiary">+{recentVisits.length - 5} older on the Sit-In Records page</p>}
            </div>
          </div>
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
