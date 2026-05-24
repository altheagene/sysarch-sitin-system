import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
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
  const [showModal, setShowModal] = useState(false);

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
    <div className="main-div dm-font min-h-screen bg-page flex">
      <AdminNavbar chosen="testimonials" />

      {/* MODAL */}
      <SearchModal show={showModal} close={() => setShowModal(false)} />

      <div className="w-full overflow-auto">

        {/* SEARCH BAR */}
        <AdminSearchBar openModal={() => setShowModal(true)} />

        <div className="p-6">

          {/* HEADER */}
          <div className="mb-5">
            <h1 className="text-xl font-bold text-primary">
              Testimonials
            </h1>

            <p className="text-sm text-secondary">
              {loading
                ? "Loading..."
                : `${testimonials.length} total testimonials`}
            </p>
          </div>

          {/* LIST */}
          <div className="grid gap-4">

            {loading ? (
              <div className="text-sm text-tertiary">
                Loading testimonials...
              </div>
            ) : testimonials.length === 0 ? (
              <div className="text-sm text-tertiary">
                No testimonials found
              </div>
            ) : (
              testimonials.map((t, index) => (
                <div
                  key={index}
                  className="
                    bg-card
                    border border-default
                    rounded-xl p-5 shadow-sm
                  "
                >
                  {/* TOP ROW */}
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-tertiary">
                      Student ID: {t.student_id}
                    </p>

                    {t.created_at && (
                      <p className="text-xs text-tertiary">
                        {new Date(t.created_at).toLocaleString()}
                      </p>
                    )}
                  </div>

                  {/* MESSAGE */}
                  <p className="text-sm text-primary leading-relaxed">
                    "{t.message}"
                  </p>
                </div>
              ))
            )}

          </div>
        </div>
      </div>
    </div>
  );
}