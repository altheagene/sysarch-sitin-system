import { useEffect, useState } from "react";
import { DotSpark } from "~/components/admin/dots";
import { FilterChip, Metric, change } from "~/components/admin/metric";
import { AdminPage, Card, Empty, SearchField, SelectField, fmtDate, heading, parseDate } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Testimonials | CCS Sit-In Admin" }];
}

type Testimonial = {
  testimonial_id?: number;
  id?: number;
  student_id: string;
  message: string;
  created_at?: string | null;
  first_name?: string;
  last_name?: string;
  id_num?: string | number;
};

/** The landing page shows the newest testimonials, in the order the API returns them. */
const ON_LANDING = 5;
const DAY = 86_400_000;

const nameOf = (t: Testimonial) => `${t.first_name ?? ""} ${t.last_name ?? ""}`.trim() || "Student";
const initials = (n: string) => n.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const keyOf = (t: Testimonial, i: number) => t.testimonial_id ?? t.id ?? i;

export default function AdminTestimonials() {
  const [rows, setRows] = useState<Testimonial[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"all" | "landing" | "month">("all");
  const [sort, setSort] = useState("newest");
  const [expanded, setExpanded] = useState<(string | number)[]>([]);

  useEffect(() => {
    setNow(new Date());
    fetch(`${SERVER}/api/testimonials`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setRows(data.testimonials || []))
      .catch(() => setRows([]))
      .finally(() => setLoaded(true));
  }, []);

  /* ───── derived ───── */
  const time = (t: Testimonial) => (t.created_at ? parseDate(t.created_at).getTime() : 0);
  const landingKeys = new Set(rows.slice(0, ON_LANDING).map(keyOf));
  const sameMonth = (t: Testimonial, offset: number) => {
    if (!now || !t.created_at) return false;
    const d = parseDate(t.created_at);
    const ref = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear();
  };
  const thisMonth = rows.filter(t => sameMonth(t, 0)).length;
  const lastMonth = rows.filter(t => sameMonth(t, 1)).length;
  const perWeek = now ? Array.from({ length: 8 }, (_, w) => rows.filter(t => {
    const days = (now.getTime() - time(t)) / DAY;
    return t.created_at && days >= (7 - w) * 7 && days < (8 - w) * 7;
  }).length) : [];
  const writers = new Set(rows.map(t => t.student_id)).size;
  const avgWords = rows.length ? Math.round(rows.reduce((s, t) => s + t.message.trim().split(/\s+/).length, 0) / rows.length) : 0;

  const q = query.trim().toLowerCase();
  const shown = rows
    .map((t, i) => ({ t, k: keyOf(t, i) }))
    .filter(({ t, k }) => (view === "landing" ? landingKeys.has(k) : view === "month" ? sameMonth(t, 0) : true))
    .filter(({ t }) => !q || `${nameOf(t)} ${t.id_num ?? ""} ${t.message}`.toLowerCase().includes(q))
    .sort((a, b) =>
      sort === "oldest" ? time(a.t) - time(b.t)
      : sort === "longest" ? b.t.message.length - a.t.message.length
      : time(b.t) - time(a.t));

  const toggle = (k: string | number) => setExpanded(x => (x.includes(k) ? x.filter(i => i !== k) : [...x, k]));
  const v = (n: number) => (loaded ? n.toLocaleString() : "—");

  return (
    <AdminPage title="Testimonials" subtitle="What students say about the CCS labs. The newest five appear on the landing page.">
      <div className="grid sm:grid-cols-3 gap-3.5">
        <Metric
          icon="bi-chat-quote" chip="violet" title="Testimonials"
          value={v(rows.length)}
          delta={loaded ? change(thisMonth, lastMonth, "vs last month") : null}
          spark={<DotSpark values={perWeek} color="var(--accent)" label="Testimonials received per week, last 8 weeks" />}
        />
        <Metric
          icon="bi-people" chip="green" title="Students who wrote one"
          value={v(writers)}
          delta={loaded ? <span className="text-tertiary">About {avgWords} words each on average</span> : null}
        />
        <Metric
          to="/" icon="bi-window" chip="gold" title="On the landing page"
          value={loaded ? `${Math.min(ON_LANDING, rows.length)} of ${rows.length}` : "—"}
          delta={<span className="text-tertiary">The newest {ON_LANDING} are shown to visitors</span>}
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2 px-[18px] pt-4 pb-3">
          <FilterChip label="All" count={loaded ? rows.length : undefined} active={view === "all"} onClick={() => setView("all")} />
          <FilterChip label="On landing page" count={loaded ? landingKeys.size : undefined} active={view === "landing"} onClick={() => setView("landing")} />
          <FilterChip label="This month" count={loaded ? thisMonth : undefined} active={view === "month"} onClick={() => setView("month")} />
          <div className="flex flex-wrap gap-2 w-full md:w-auto md:ml-auto">
            <SelectField label="Sort" value={sort} onChange={setSort} className="w-full sm:w-[150px]">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="longest">Longest first</option>
            </SelectField>
            <SearchField value={query} onChange={setQuery} placeholder="Search by name or message" className="w-full sm:w-[240px]" />
          </div>
        </div>

        {!shown.length ? (
          <div className="border-t border-default">
            <Empty
              icon="bi-chat-quote"
              title={!loaded ? "Loading…" : q || view !== "all" ? "No matching testimonials" : "No testimonials yet"}
              text={!loaded ? undefined : q || view !== "all" ? "Try a different filter or word." : "Students can leave one from their dashboard."}
            />
          </div>
        ) : (
          <ul className="list-none m-0 px-[18px] pb-[18px] pt-1 grid md:grid-cols-2 2xl:grid-cols-3 gap-3.5">
            {shown.map(({ t, k }) => {
              const name = nameOf(t);
              const long = t.message.length > 220;
              const open = expanded.includes(k);
              const onLanding = landingKeys.has(k);
              return (
                <li key={k} className="rounded-xl border border-default bg-[var(--surface)]/50 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <i className="bi bi-quote text-[var(--accent)] text-[1.6rem] leading-none -ml-1" aria-hidden />
                    {onLanding && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--goldPale)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--goldInk)]">
                        <i className="bi bi-window" aria-hidden />On landing page
                      </span>
                    )}
                  </div>
                  <div>
                    <p className={`m-0 text-[13.5px] leading-relaxed text-primary whitespace-pre-wrap break-words ${long && !open ? "line-clamp-4" : ""}`}>{t.message}</p>
                    {long && (
                      <button type="button" onClick={() => toggle(k)} className="mt-1 !bg-transparent border-0 p-0 text-[11.5px] font-bold !text-[var(--accent)] hover:underline hover:!scale-100">
                        {open ? "Show less" : "Show more"}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-auto pt-3 border-t border-default">
                    <span className="w-9 h-9 rounded-full bg-[var(--accentPale)] dark:bg-white/[0.08] text-[12px] font-bold text-[var(--accent)] flex items-center justify-center shrink-0">
                      {initials(name)}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className={`${heading} block font-semibold text-[13px] text-primary truncate`}>{name}</span>
                      <span className="block text-[11.5px] text-tertiary">{t.id_num ?? t.student_id}</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] text-tertiary">{t.created_at ? fmtDate(t.created_at) : "—"}</span>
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
