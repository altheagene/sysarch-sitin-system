import { useEffect, useRef, useState } from "react";
import { DotSpark } from "~/components/admin/dots";
import { Metric } from "~/components/admin/metric";
import { AdminPage, Button, Card, Empty, FormField, IconAction, Modal, Notice, SearchField, fmtDate, fmtTime, heading, inputCls, parseDate, textareaCls } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Announcements | CCS Sit-In Admin" }];
}

type Announcement = {
  id: number;
  title: string;
  body: string;
  created_at: string;
  updated_at?: string | null;
};

const TITLE_MAX = 120;
const DAY = 86_400_000;

function ago(s: string, now: Date) {
  const days = Math.floor((now.getTime() - parseDate(s).getTime()) / DAY);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : days < 30 ? `${days} days ago` : fmtDate(s);
}
const monthKey = (s: string) => parseDate(s).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export default function Announcements() {
  const [data, setData] = useState<Announcement[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [students, setStudents] = useState<number | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<number[]>([]);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  // composer: empty = new post, `editing` set = editing that post
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const [deleting, setDeleting] = useState<Announcement | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    setNow(new Date());
    fetchAnnouncements();
    fetch(`${SERVER}/api/getstudents`, { credentials: "include" })
      .then(res => res.json())
      .then(d => setStudents(Array.isArray(d.students) ? d.students.length : null))
      .catch(() => setStudents(null));
  }, []);

  async function fetchAnnouncements() {
    try {
      const res = await fetch(`${SERVER}/api/announcements`);
      const json = await res.json();
      setData(json.announcements || []);
    } catch {
      setData([]);
    } finally {
      setLoaded(true);
    }
  }

  function startEdit(a: Announcement) {
    setEditing(a);
    setTitle(a.title);
    setBody(a.body);
    setFormError(null);
    setTimeout(() => {
      titleRef.current?.focus();
      titleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  }

  function resetComposer() {
    setEditing(null);
    setTitle("");
    setBody("");
    setFormError(null);
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    if (!title.trim() || !body.trim()) {
      setFormError("Add a title and a message.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch(editing ? `${SERVER}/api/announcements/${editing.id}` : `${SERVER}/api/admin/announcement`, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.success === false) throw new Error(d.message);
      setNotice({ tone: "ok", text: editing ? `Saved changes to "${title.trim()}".` : `Posted "${title.trim()}". Students will see it on their dashboard.` });
      resetComposer();
      fetchAnnouncements();
    } catch (err) {
      setFormError((err as Error).message || "Couldn't save the announcement. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const a = deleting;
    setRemoving(true);
    try {
      const res = await fetch(`${SERVER}/api/announcements/${a.id}`, { method: "DELETE", credentials: "include" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.success === false) throw new Error(d.message);
      setNotice({ tone: "ok", text: `Deleted "${a.title}".` });
      if (editing?.id === a.id) resetComposer();
      fetchAnnouncements();
    } catch (err) {
      setNotice({ tone: "error", text: (err as Error).message || "Couldn't delete the announcement." });
    } finally {
      setRemoving(false);
      setDeleting(null);
    }
  }

  /* ───── derived ───── */
  const sorted = [...data].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const latest = sorted[0];
  const thisMonth = now ? data.filter(a => { const d = parseDate(a.created_at); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length : 0;
  const perWeek = now ? Array.from({ length: 8 }, (_, w) => data.filter(a => {
    const days = (now.getTime() - parseDate(a.created_at).getTime()) / DAY;
    return days >= (7 - w) * 7 && days < (8 - w) * 7;
  }).length) : [];

  const q = query.trim().toLowerCase();
  const shown = sorted.filter(a => !q || `${a.title} ${a.body}`.toLowerCase().includes(q));
  const months = [...new Set(shown.map(a => monthKey(a.created_at)))];
  const edited = (a: Announcement) => !!a.updated_at && a.updated_at !== a.created_at;
  const toggle = (id: number) => setExpanded(x => (x.includes(id) ? x.filter(i => i !== id) : [...x, id]));
  const v = (n: number) => (loaded ? n.toLocaleString() : "—");

  return (
    <AdminPage title="Announcements" subtitle="Posts here appear on every student's dashboard.">
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-megaphone" chip="violet" title="Announcements"
          value={v(data.length)}
          delta={loaded ? <span className="text-tertiary">{thisMonth} posted this month</span> : null}
          spark={<DotSpark values={perWeek} color="var(--accent)" label="Announcements posted per week, last 8 weeks" />}
        />
        <Metric
          icon="bi-clock-history" chip="gold" title="Last posted"
          value={loaded && now ? (latest ? ago(latest.created_at, now).replace(/^./, c => c.toUpperCase()) : "Never") : "—"}
          delta={loaded ? <span className="text-tertiary">{latest ? latest.title : "Nothing posted yet"}</span> : null}
        />
        <Metric
          to="/students" icon="bi-people" chip="green" title="Audience"
          value={students === null ? "—" : students.toLocaleString()}
          delta={<span className="text-tertiary">Every registered student sees new posts</span>}
        />
      </div>

      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}

      <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-3.5 items-start">
        {/* ───── posted ───── */}
        <Card padded={false} className="order-2 xl:order-1">
          <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3">
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>
              Posted <span className="ml-1 text-tertiary font-medium">{loaded ? shown.length : ""}</span>
            </h2>
            <SearchField value={query} onChange={setQuery} placeholder="Search announcements" className="w-full sm:w-[240px]" />
          </div>

          {!shown.length ? (
            <div className="border-t border-default">
              <Empty
                icon="bi-megaphone"
                title={!loaded ? "Loading…" : q ? "No matching announcements" : "No announcements yet"}
                text={!loaded ? undefined : q ? "Try a different word." : "Write one on the right to let students know about lab news."}
              />
            </div>
          ) : months.map(m => (
            <section key={m}>
              <p className="m-0 px-[18px] py-2 border-t border-default bg-[var(--surface)]/60 text-[11px] font-bold uppercase tracking-[0.06em] text-tertiary">{m}</p>
              <ul className="list-none m-0 p-0">
                {shown.filter(a => monthKey(a.created_at) === m).map(a => {
                  const d = parseDate(a.created_at);
                  const long = a.body.length > 220 || a.body.split("\n").length > 3;
                  const open = expanded.includes(a.id);
                  const isEditing = editing?.id === a.id;
                  return (
                    <li key={a.id} className={`flex gap-4 px-[18px] py-4 border-t border-default ${isEditing ? "bg-[var(--accentPale)]/60" : ""}`}>
                      <span className="w-11 shrink-0 text-center leading-none pt-0.5">
                        <span className={`${heading} block text-[20px] font-semibold tabular-nums text-primary`}>{d.getDate()}</span>
                        <span className="block mt-1 text-[10.5px] font-semibold uppercase text-tertiary">{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="m-0 text-[14px] font-bold text-primary">{a.title}</h3>
                          <span className="flex shrink-0 -mt-1 -mr-1.5">
                            <IconAction icon="bi-pencil" label={`Edit "${a.title}"`} onClick={() => startEdit(a)} />
                            <IconAction icon="bi-trash3" tone="danger" label={`Delete "${a.title}"`} onClick={() => setDeleting(a)} />
                          </span>
                        </div>
                        <p className={`m-0 mt-1 text-[13px] text-secondary leading-relaxed whitespace-pre-wrap ${long && !open ? "line-clamp-3" : ""}`}>{a.body}</p>
                        <p className="m-0 mt-2 flex flex-wrap items-center gap-x-2 text-[11.5px] text-tertiary">
                          <span>{fmtTime(a.created_at)}{now ? ` · ${ago(a.created_at, now)}` : ""}</span>
                          {edited(a) && <span title={`Edited ${fmtDate(a.updated_at)} ${fmtTime(a.updated_at)}`}>· Edited</span>}
                          {isEditing && <span className="font-semibold text-[var(--accent)]">· Editing</span>}
                          {long && (
                            <button type="button" onClick={() => toggle(a.id)} className="!bg-transparent border-0 p-0 text-[11.5px] font-bold !text-[var(--accent)] hover:underline hover:!scale-100">
                              {open ? "Show less" : "Show more"}
                            </button>
                          )}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </Card>

        {/* ───── composer ───── */}
        <Card className="order-1 xl:order-2 xl:sticky xl:top-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{editing ? "Edit announcement" : "New announcement"}</h2>
              <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">{editing ? `Posted ${fmtDate(editing.created_at)}` : "Shown on every student's dashboard"}</p>
            </div>
            {editing && <Button size="sm" variant="ghost" onClick={resetComposer}>Cancel</Button>}
          </div>

          <form onSubmit={handleSave} className="mt-4 flex flex-col gap-3">
            <FormField label="Title" hint={`${title.length}/${TITLE_MAX}`}>
              <input ref={titleRef} className={inputCls} value={title} maxLength={TITLE_MAX} onChange={e => setTitle(e.target.value)} placeholder="e.g. Lab 530 closed on Friday" />
            </FormField>
            <FormField label="Message">
              <textarea className={`${textareaCls} !min-h-[130px]`} rows={5} value={body} onChange={e => setBody(e.target.value)} placeholder="What do students need to know?" />
            </FormField>

            {(title.trim() || body.trim()) && (
              <div>
                <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-tertiary">Preview</p>
                <div className="rounded-lg border border-default bg-[var(--surface)]/50 p-3">
                  <p className="m-0 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)]"><i className="bi bi-megaphone" />CCS Admin · {editing ? fmtDate(editing.created_at) : "Just now"}</p>
                  <p className="m-0 mt-1 text-[13.5px] font-bold text-primary break-words">{title.trim() || "Untitled"}</p>
                  <p className="m-0 mt-1 text-[12.5px] text-secondary leading-relaxed whitespace-pre-wrap break-words">{body.trim() || "…"}</p>
                </div>
              </div>
            )}

            {formError && <Notice tone="error">{formError}</Notice>}
            <Button type="submit" variant="primary" icon={editing ? "bi-check-lg" : "bi-send"} disabled={saving} className="w-full">
              {saving ? "Saving…" : editing ? "Save changes" : "Post announcement"}
            </Button>
          </form>
        </Card>
      </div>

      <Modal
        open={!!deleting}
        title="Delete announcement?"
        subtitle={deleting ? `"${deleting.title}" will be removed for all students. This can't be undone.` : undefined}
        onClose={() => !removing && setDeleting(null)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" disabled={removing} onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-trash" disabled={removing} onClick={confirmDelete}>{removing ? "Deleting…" : "Delete"}</Button>
        </>}
      />
    </AdminPage>
  );
}
