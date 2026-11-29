import { useEffect, useState } from "react";
import { AdminPage, Card, CardHeader, Empty, Loading, SearchField, fmtDate } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Testimonials | CCS Sit-In Admin" }];
}

type Testimonial = {
  id?: number;
  student_id: string;
  message: string;
  created_at?: string;
  first_name?: string;
  last_name?: string;
  id_num?: string | number;
};

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(`${SERVER}/api/testimonials`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setTestimonials(data.testimonials || []))
      .catch(() => setTestimonials([]))
      .finally(() => setLoading(false));
  }, []);

  const q = query.trim().toLowerCase();
  const shown = testimonials.filter(t =>
    !q || `${t.first_name ?? ""} ${t.last_name ?? ""} ${t.id_num ?? ""} ${t.message}`.toLowerCase().includes(q),
  );

  return (
    <AdminPage title="Testimonials" subtitle="What students say about the CCS labs. Shown on the landing page.">
      <Card padded={false}>
        <div className="px-[18px] py-4">
          <CardHeader
            title="All testimonials"
            subtitle={loading ? "Loading…" : `${testimonials.length} testimonial${testimonials.length === 1 ? "" : "s"}`}
            action={<SearchField value={query} onChange={setQuery} placeholder="Search by name or message" className="w-full sm:w-[280px]" />}
          />
        </div>

        {loading ? <Loading text="Loading testimonials…" /> : shown.length === 0 ? (
          <Empty icon="bi-chat-quote" title={q ? "No matching testimonials" : "No testimonials yet"} text={q ? "Try a different name or word." : "Students can leave one from their dashboard."} />
        ) : (
          <ul className="list-none m-0 p-5 pt-1 grid md:grid-cols-2 gap-4">
            {shown.map((t, i) => {
              const name = `${t.first_name ?? ""} ${t.last_name ?? ""}`.trim() || "Student";
              return (
                <li key={t.id ?? i} className="rounded-xl bg-[var(--surface)] p-5 flex flex-col gap-4">
                  <p className="m-0 text-[13.5px] leading-relaxed">
                    <i className="bi bi-quote text-[#5523B5] dark:text-[#C9B6F7] text-[1.3rem] align-[-0.2em] mr-1" aria-hidden />
                    {t.message}
                  </p>
                  <div className="flex items-center gap-3 mt-auto">
                    <span className="w-9 h-9 rounded-full bg-card text-[0.8rem] font-bold text-[#5523B5] dark:text-[#C9B6F7] flex items-center justify-center shrink-0">
                      {name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase()}
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block font-semibold text-[13px] truncate">{name}</span>
                      <span className="block text-[0.8rem] text-secondary">{t.id_num ?? t.student_id} · {fmtDate(t.created_at)}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </AdminPage>
  );
}
