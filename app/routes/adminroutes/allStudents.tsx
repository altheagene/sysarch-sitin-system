import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import SERVER from "../../config";

type Student = {
  id_num: string | number;
  first_name: string;
  middle_name?: string;
  last_name: string;
  course: string;
  level: number | string;
  sessions?: number;
  email: string;
  password?: string;
  points?: number;
};

const EMPTY_STUDENT: Student & { sessions: number } = {
  id_num: "",
  first_name: "",
  middle_name: "",
  last_name: "",
  course: "",
  level: "",
  sessions: 0,
  email: "",
  password: "",
  points: 0
};

const COURSES = ["BSIT", "BSCS"];

const YEAR_LEVELS = [1, 2, 3, 4];
// ================= MODAL BASE =================

function Modal({
  show,
  onClose,
  children,
}: {
  show: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function ModalHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  return (
    <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between">
      <div>
        <p className="text-base font-bold text-primary">{title}</p>
        {subtitle && (
          <p className="text-xs text-tertiary mt-0.5">{subtitle}</p>
        )}
      </div>

      <button
        onClick={onClose}
        className="text-tertiary hover:text-primary text-lg leading-none mt-0.5"
      >
        <span className="bi bi-x-lg" />
      </button>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-secondary uppercase tracking-wide">
        {label}
      </label>

      {children}
    </div>
  );
}

const inputCls =
  "border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition";

// ================= VIEW MODAL =================

function ViewStudentModal({
  student,
  onClose,
}: {
  student: Student | null;
  onClose: () => void;
}) {
  return (
    <Modal show={!!student} onClose={onClose}>
      <ModalHeader
        title="Student Information"
        subtitle="Student details overview"
        onClose={onClose}
      />

      {student && (
        <>
          <div className="p-6 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center">
                <span className="text-xl font-bold text-violet-700">
                  {student.first_name?.[0]}
                  {student.last_name?.[0]}
                </span>
              </div>

              <div>
                <p className="text-lg font-bold text-primary">
                  {student.first_name} {student.middle_name}{" "}
                  {student.last_name}
                </p>

                <p className="text-sm text-tertiary">
                  ID: {student.id_num}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs uppercase font-bold text-tertiary mb-1">
                  Course
                </p>

                <p className="text-sm font-semibold text-slate-700">
                  {student.course}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs uppercase font-bold text-tertiary mb-1">
                  Year Level
                </p>

                <p className="text-sm font-semibold text-slate-700">
                  Year {student.level}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 col-span-2">
                <p className="text-xs uppercase font-bold text-tertiary mb-1">
                  Email
                </p>

                <p className="text-sm font-semibold text-slate-700 break-all">
                  {student.email}
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 col-span-2">
                <p className="text-xs uppercase font-bold text-tertiary mb-1">
                  Remaining Sessions
                </p>

                <p className="text-sm font-semibold text-slate-700">
                  {student.sessions ?? 0}
                </p>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

// ================= ADD MODAL =================

function AddStudentModal({
  show,
  onClose,
  onAdd,
}: {
  show: boolean;
  onClose: () => void;
  onAdd: (s: Student) => void;
}) {
  const [form, setForm] = useState({ ...EMPTY_STUDENT });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  function set(key: string, val: string | number) {
    setForm((p) => ({ ...p, [key]: val }));
  }

  async function handleSubmit() {
  if (!form) return;

  // if user is trying to change password
  if (form.password && form.password.trim() !== "") {
    if (form.password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }
  }

  setSaving(true);

  try {
    // IMPORTANT: remove password if empty so it won't overwrite existing one
    const payload = { ...form };

    if (!payload.password || payload.password.trim() === "") {
      delete payload.password;
    }

    const res = await fetch(`${SERVER}/api/students/${form.id_num}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (data.success) {
      onAdd(form);
      onClose();
    }
  } catch (err) {
    console.log(err);
  }

  setSaving(false);
  }

  return (
    <Modal show={show} onClose={onClose}>
      <ModalHeader
        title="Add Student"
        subtitle="Fill in the student's details"
        onClose={onClose}
      />

      <div className="p-6 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          <Field label="First Name">
            <input
              className={inputCls}
              value={form.first_name}
              onChange={(e) => set("first_name", e.target.value)}
              placeholder="Juan"
            />
          </Field>

          <Field label="Middle Name">
            <input
              className={inputCls}
              value={form.middle_name}
              onChange={(e) => set("middle_name", e.target.value)}
              placeholder="Santos"
            />
          </Field>

          <Field label="Last Name">
            <input
              className={inputCls}
              value={form.last_name}
              onChange={(e) => set("last_name", e.target.value)}
              placeholder="Dela Cruz"
            />
          </Field>
        </div>

        <Field label="ID Number">
          <input
            className={inputCls}
            value={form.id_num}
            onChange={(e) => set("id_num", e.target.value)}
            placeholder="2024-00001"
          />
        </Field>

        <Field label="Email">
          <input
            className={inputCls}
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="juan@email.com"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Course">
            <select
              className={inputCls}
              value={form.course}
              onChange={(e) => set("course", e.target.value)}
            >
              <option value="">Select Course</option>

              {COURSES.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </Field>

         <Field label="Year Level">
          <select
            className={inputCls}
            value={form.level}
            onChange={(e) => set("level", Number(e.target.value))}
          >
            <option value="">Select Year</option>

            {YEAR_LEVELS.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </Field>
        </div>

        <Field label="Sessions">
          <input
            className={inputCls}
            type="number"
            min={0}
            value={form.sessions}
            onChange={(e) => set("sessions", Number(e.target.value))}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Password">
            <input
              type="password"
              className={inputCls}
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
            />
          </Field>

          <Field label="Confirm Password">
            <input
              type="password"
              className={inputCls}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm rounded-xl border border-slate-200 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-5 py-2 text-sm rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add Student"}
        </button>
      </div>
    </Modal>
  );
}

function EditStudentModal({
  student,
  onClose,
  onSave,
}: {
  student: Student | null;
  onClose: () => void;
  onSave: (s: Student) => void;
}) {
  const [form, setForm] = useState<Student | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (student) {
        setForm({
        ...student,
        password: "", // always empty
        });
        setConfirmPassword("");
    }
    }, [student]);

  function set(key: string, val: string | number) {
    setForm((p) => (p ? { ...p, [key]: val } : p));
  }

  async function handleSubmit() {
    if (!form) return;

    if (form.password && form.password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch(
        `${SERVER}/api/students/${form.id_num}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (data.success) {
        onSave(form);
        onClose();
      }
    } catch (err) {
      console.log(err);
    }

    setSaving(false);
  }

  return (
    <Modal show={!!student} onClose={onClose}>
      <ModalHeader
        title="Edit Student"
        subtitle="Update student details"
        onClose={onClose}
      />

      {form && (
        <>
          <div className="p-6 flex flex-col gap-4">

            {/* NAME */}
            <div className="grid grid-cols-3 gap-3">
              <Field label="First Name">
                <input
                  className={inputCls}
                  value={form.first_name}
                  onChange={(e) => set("first_name", e.target.value)}
                />
              </Field>

              <Field label="Middle Name">
                <input
                  className={inputCls}
                  value={form.middle_name ?? ""}
                  onChange={(e) => set("middle_name", e.target.value)}
                />
              </Field>

              <Field label="Last Name">
                <input
                  className={inputCls}
                  value={form.last_name}
                  onChange={(e) => set("last_name", e.target.value)}
                />
              </Field>
            </div>

            {/* ID */}
            <Field label="ID Number">
              <input className={inputCls} value={form.id_num} disabled />
            </Field>

            {/* EMAIL */}
            <Field label="Email">
              <input
                className={inputCls}
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>

            {/* COURSE + YEAR */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Course">
                <select
                  className={inputCls}
                  value={form.course}
                  onChange={(e) => set("course", e.target.value)}
                >
                  {COURSES.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Year Level">
                <select
                  className={inputCls}
                  value={form.level}
                  onChange={(e) => set("level", Number(e.target.value))}
                >
                  {YEAR_LEVELS.map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* SESSIONS */}
            <Field label="Sessions">
              <input
                type="number"
                className={inputCls}
                value={form.sessions ?? 0}
                onChange={(e) => set("sessions", Number(e.target.value))}
              />
            </Field>

            {/* PASSWORD */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="New Password">
                <input
                  type="password"
                  className={inputCls}
                  value={form.password ?? ""}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="Leave blank if unchanged"
                />
              </Field>

              <Field label="Confirm Password">
                <input
                  type="password"
                  className={inputCls}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Field>
            </div>

          </div>

          <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-xl border border-slate-200 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-5 py-2 text-sm rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

function DeleteStudentModal({
  student,
  onClose,
  onDelete,
}: {
  student: Student | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!student) return;

    setDeleting(true);

    try {
      const res = await fetch(
        `${SERVER}/api/students/${student.id_num}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json();

      if (data.success) {
        onDelete(student.id_num);
        onClose();
      }
    } catch (err) {
      console.log(err);
    }

    setDeleting(false);
  }

  return (
    <Modal show={!!student} onClose={onClose}>
      <ModalHeader
        title="Delete Student"
        subtitle="This action cannot be undone"
        onClose={onClose}
      />

      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0">
            <span className="bi bi-trash text-red-500 text-xl" />
          </div>

          <div>
            <p className="text-sm font-semibold text-primary">
              Delete {student?.first_name} {student?.middle_name ?? ""} {student?.last_name}?
            </p>
            <p className="text-xs text-tertiary mt-0.5">
              ID: {student?.id_num}
            </p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-red-500 leading-relaxed">
            All records, sessions, and data linked to this student will be permanently removed.
          </p>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm rounded-xl border border-slate-200 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-5 py-2 text-sm rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}
// ================= MAIN PAGE =================

export default function AllStudents() {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<Student | null>(null);
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    fetch(`${SERVER}/api/getstudents`, { method: "GET", credentials: "include" })
      .then((res) => res.json())
      .then((data) => setStudents(data.students));
  }, []);

  const filtered = students?.filter((s) => {
    const q = search?.toLowerCase();
    return (
      s.id_num.toString().toLowerCase().includes(q) ||
      s.first_name.toLowerCase().includes(q) ||
      s.last_name.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  async function handleResetSessions() {
    const confirmReset = window.confirm(
      "Are you sure you want to reset ALL student sessions to 30?\nThis action cannot be undone."
    );

    if (!confirmReset) return;

    setResetting(true);

    try {
      const res = await fetch(`${SERVER}/api/students/reset-sessions`, {
        method: "PUT",
        credentials: "include",
      });

      const data = await res.json();

      if (data.success) {
        alert("All sessions reset to 30");
        // refresh table
        setStudents((prev) =>
          prev ? prev.map((s) => ({ ...s, sessions: 30 })) : prev
        );
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.log(err);
    }

    setResetting(false);
  }

  function handleAdd(s: Student) {
    setStudents((prev) => (prev ? [...prev, s] : [s]))
  }

  function handleSave(s: Student) {
    setStudents((prev) =>
      prev ? prev.map((x) => (x.id_num === s.id_num ? s : x)) : prev
    );
  }

  function handleDelete(id: string) {
    setStudents((prev) => prev ? prev.filter((x) => x.id_num !== id) : prev);
  }

  return (
    <div className="main-div bg-page dm-font">
      <AdminNavbar chosen="students" />
      <SearchModal show={showModal} close={() => setShowModal(false)} />

      <AddStudentModal show={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAdd} />
      <EditStudentModal student={editStudent} onClose={() => setEditStudent(null)} onSave={handleSave} />
      <DeleteStudentModal student={deleteStudent} onClose={() => setDeleteStudent(null)} onDelete={handleDelete} />
        <ViewStudentModal
            student={viewStudent}
            onClose={() => setViewStudent(null)}
            />

      <div className="w-full bg-page overflow-auto">
        <AdminSearchBar openModal={() => setShowModal(true)} />

        <div className="bg-page min-h-[calc(100vh-60px)] p-6">

          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-xl font-bold text-primary tracking-tight">Students</h1>
              <p className="text-sm text-secondary mt-0.5">
                {students ? `${students.length} total students` : "Loading..."}
              </p>
            </div>
            <div className="flex items-center gap-3">
               <button
                  onClick={() => setShowAddModal(true)}
className="flex items-center gap-2 px-4 py-2.5 bg-violet-100 text-violet-700 hover:bg-violet-200 text-sm font-semibold rounded-xl transition"                  >
                    <span className="bi bi-plus-lg" />
                    Add Student
                  </button>
                  <button
                  onClick={handleResetSessions}
                  disabled={resetting}
className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 text-sm font-semibold rounded-xl transition disabled:opacity-50"                >
                  <span className="bi bi-arrow-counterclockwise" />
                  {resetting ? "Resetting..." : "Reset Sessions"}
                </button>
            </div>
           
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <span className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-tertiary text-sm" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, course, or email..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-primary"
              >
                <span className="bi bi-x-lg text-xs" />
              </button>
            )}
          </div>

          {/* Table */}
          <div className="bg-card rounded-2xl border border-default shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-default bg-surface">
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    ID Number
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Sessions
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Points
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-secondary uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {!students ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-tertiary">
                        <span className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                        <p className="text-sm">Loading students...</p>
                      </div>
                    </td>
                  </tr>
                ) : filtered?.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <span className="bi bi-people text-4xl text-slate-200" />
                        <p className="text-sm text-tertiary">No students found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered?.map((stud) => (
                    <tr
                      key={stud.email}
                      className="border-t border-default hover:bg-surfaceHover transition-colors"
                    >
                      <td className="px-5 py-3.5 text-sm text-secondary font-mono">
                        {stud.id_num}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-violet-700">
                              {stud.first_name?.[0]}{stud.last_name?.[0]}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-primary">
                            {stud.first_name} {stud.last_name}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F] text-xs font-semibold">
                          {stud.course}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-100">
                          Year {stud.level}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${(stud.sessions ?? 0) > 0 ? "bg-green-400" : "bg-red-300"}`} />
                          <span className="text-sm text-primary">{stud.sessions ?? 0}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${(stud.points ?? 0) > 50 ? "bg-green-400" : "bg-amber-400"}`} />
                        <span className="text-sm text-primary">
                          {stud.points ?? 0}
                        </span>
                      </div>
                    </td>
                      <td className="px-5 py-3.5 text-sm text-secondary">{stud.email}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1 justify-end">
                            <button
                                onClick={() => setViewStudent(stud)}
                                className="p-1.5 rounded-lg hover:bg-blue-50 text-tertiary hover:text-blue-600 transition-colors"
                                title="View"
                                >
                                <span className="bi bi-eye text-sm" />
                            </button>
                          <button
                            onClick={() => setEditStudent(stud)}
                            className="p-1.5 rounded-lg hover:bg-violet-50 text-tertiary hover:text-violet-700 transition-colors"
                            title="Edit"
                          >
                            <span className="bi bi-pencil text-sm" />
                          </button>
                          <button
                            onClick={() => setDeleteStudent(stud)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-tertiary hover:text-red-500 transition-colors"
                            title="Delete"
                          >
                            <span className="bi bi-trash text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Footer count */}
            {filtered && filtered.length > 0 && (
              <div className="px-5 py-3 border-t border-default bg-surface">
                <p className="text-xs text-tertiary">
                  Showing {filtered.length} of {students?.length} students
                  {search && ` · filtered by "${search}"`}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}