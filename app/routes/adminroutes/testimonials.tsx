import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SERVER from "../../config";

type Testimonial = {
  id?: number;
  student_id: string;
  message: string;
  created_at?: string;
};

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${SERVER}/api/testimonials`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        setTestimonials(data.testimonials || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="main-div dm-font min-h-screen bg-[#F4F3FF] flex">
      <AdminNavbar chosen="testimonials" />

      <div className="w-full p-6 overflow-auto">
        {/* HEADER */}
        <div className="mb-5">
          <h1 className="text-xl font-bold text-slate-800">Testimonials</h1>
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading..."
              : `${testimonials.length} total testimonials`}
          </p>
        </div>

        {/* LIST */}
        <div className="grid gap-4">
          {loading ? (
            <div className="text-sm text-slate-400">Loading testimonials...</div>
          ) : testimonials.length === 0 ? (
            <div className="text-sm text-slate-400">
              No testimonials found
            </div>
          ) : (
            testimonials.map((t, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-slate-400">
                    Student ID: {t.student_id}
                  </p>

                  {t.created_at && (
                    <p className="text-xs text-slate-300">
                      {new Date(t.created_at).toLocaleString()}
                    </p>
                  )}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  "{t.message}"
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}