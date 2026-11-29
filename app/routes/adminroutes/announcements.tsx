import { useEffect, useState } from "react";
import { AdminPage, Button, Card, CardHeader, Empty, FormField, Loading, Modal, SearchField, fmtDate, fmtTime, inputCls, textareaCls } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Announcements | CCS Sit-In Admin" }];
}

type Announcement = {
  id: number;
  title: string;
  body: string;
  created_at: string;
};

export default function Announcements() {
  const [data, setData] = useState<Announcement[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Announcement | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [deleting, setDeleting] = useState<Announcement | null>(null);

  useEffect(() => {
    fetchAnnouncements();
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

  function openCreate() {
    setEditItem(null);
    setTitle("");
    setBody("");
    setFormError(null);
    setShowModal(true);
  }

  function openEdit(item: Announcement) {
    setEditItem(item);
    setTitle(item.title);
    setBody(item.body);
    setFormError(null);
    setShowModal(true);
  }

  async function handleSave() {
    if (!title.trim() || !body.trim()) {
      setFormError("Add a title and a message.");
      return;
    }
    setSaving(true);
    const url = editItem ? `${SERVER}/api/announcements/${editItem.id}` : `${SERVER}/api/admin/announcement`;
    try {
      const res = await fetch(url, {
        method: editItem ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: title.trim(), body: body.trim() }),
      });
      if (!res.ok) throw new Error();
      setShowModal(false);
      fetchAnnouncements();
    } catch {
      setFormError("Couldn't save the announcement. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    await fetch(`${SERVER}/api/announcements/${deleting.id}`, { method: "DELETE", credentials: "include" });
    setDeleting(null);
    fetchAnnouncements();
  }

  const q = query.trim().toLowerCase();
  const shown = data.filter(a => !q || `${a.title} ${a.body}`.toLowerCase().includes(q));

  return (
    <AdminPage
      title="Announcements"
      subtitle="Posts here appear on every student's dashboard."
      actions={<Button variant="primary" icon="bi-plus-lg" onClick={openCreate}>New announcement</Button>}
    >
      <Card padded={false}>
        <div className="px-[18px] py-4">
          <CardHeader
            title="Posted announcements"
            subtitle={`${data.length} announcement${data.length === 1 ? "" : "s"}`}
            action={<SearchField value={query} onChange={setQuery} placeholder="Search announcements" className="w-full sm:w-[280px]" />}
          />
        </div>

        {!loaded ? <Loading text="Loading announcements…" /> : shown.length === 0 ? (
          <Empty icon="bi-megaphone" title={q ? "No matching announcements" : "No announcements yet"} text={q ? "Try a different word." : "Post one to let students know about lab news."} />
        ) : (
          <ul className="list-none m-0 px-5 pb-5 flex flex-col gap-3">
            {shown.map(a => (
              <li key={a.id} className="rounded-xl bg-[var(--surface)] p-5 flex flex-col sm:flex-row gap-4">
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[0.8rem] text-secondary">{fmtDate(a.created_at)} · {fmtTime(a.created_at)}</p>
                  <h3 className="m-0 mt-1 text-[14px] font-bold">{a.title}</h3>
                  <p className="m-0 mt-1.5 text-[13px] text-secondary leading-relaxed whitespace-pre-wrap">{a.body}</p>
                </div>
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button size="sm" icon="bi-pencil" onClick={() => openEdit(a)}>Edit</Button>
                  <Button size="sm" variant="danger" icon="bi-trash" onClick={() => setDeleting(a)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={showModal}
        title={editItem ? "Edit announcement" : "New announcement"}
        subtitle="Students see this on their dashboard."
        onClose={() => setShowModal(false)}
        footer={<>
          <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : editItem ? "Save changes" : "Post announcement"}</Button>
        </>}
      >
        <div className="flex flex-col gap-4">
          <FormField label="Title">
            <input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          </FormField>
          <FormField label="Message">
            <textarea className={textareaCls} rows={5} value={body} onChange={e => setBody(e.target.value)} />
          </FormField>
          {formError && <p role="alert" className="m-0 text-[0.86rem] text-red-600 dark:text-red-400">{formError}</p>}
        </div>
      </Modal>

      <Modal
        open={!!deleting}
        title="Delete announcement?"
        subtitle={deleting ? `"${deleting.title}" will be removed for all students. This can't be undone.` : undefined}
        onClose={() => setDeleting(null)}
        width="max-w-[440px]"
        footer={<>
          <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
          <Button variant="danger" icon="bi-trash" onClick={confirmDelete}>Delete</Button>
        </>}
       />
    </AdminPage>
  );
}
