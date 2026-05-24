import { useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import { useLocation } from "react-router";
import SERVER from "../../config";

export default function UserUI() {
  const location = useLocation();

  const [userInfo, setUserInfo] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [unread, setUnread] = useState<any[]>([]);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [showAllRules, setShowAllRules] = useState(false);
  const [testimonial, setTestimonial] = useState("");
  const [submittingTestimonial, setSubmittingTestimonial] = useState(false);

  async function submitTestimonial() {
    if (!testimonial.trim()) return;
    setSubmittingTestimonial(true);
    try {
      const res = await fetch(`${SERVER}/api/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          student_id: userInfo?.id,
          message: testimonial,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestimonial("");
        setShowTestimonialModal(false);
        alert("Thank you for your testimonial!");
      }
    } catch (err) {
      console.log(err);
    }
    setSubmittingTestimonial(false);
  }

  useEffect(() => {
    fetch(`${SERVER}/api/me`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) window.location.href = "/login";
        return res.json();
      })
      .then((data) => {
        if (!data.loggedIn) window.location.href = "/login";
      });
  }, []);

  useEffect(() => {
    fetch(`${SERVER}/getaccinfo`, { method: "POST", credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUserInfo(data));

    fetch(`${SERVER}/api/announcements`)
      .then((res) => res.json())
      .then((data) => setAnnouncements(data.announcements));

    fetch(`${SERVER}/api/getunread`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUnread(data.unread));
  }, []);

  const initials = userInfo
    ? `${userInfo.first_name?.[0] ?? ""}${userInfo.last_name?.[0] ?? ""}`.toUpperCase()
    : "—";

  const rules = [
    "Maintain silence, proper decorum, and discipline inside the laboratory. Mobile phones must be switched off.",
    "Games are not allowed inside the lab — computer-related, card, or otherwise.",
    "Internet access is allowed only with instructor permission. Downloading and installing software are strictly prohibited.",
    "Accessing websites unrelated to the course is not allowed.",
    "Deleting computer files, programs, or applications is strictly prohibited.",
    "Observe a 15-minute allowance per computer use. Overtime units will be given to sit-in students.",
    "Do not enter the lab unless the instructor is present. Bags must be deposited at the counter.",
    "Chewing gum, eating, drinking, smoking, and vandalism are prohibited.",
    "Anyone causing continual disturbance will be asked to leave.",
    "Hostile or threatening behavior will result in removal from the lab.",
    "Serious offenses may involve the Civil Security Office (CSU).",
    "Any technical problem must be reported to the supervisor or instructor immediately.",
  ];

  const visibleRules = showAllRules ? rules : rules.slice(0, 4);

  const quickActions = [
    {
      icon: "bi-calendar-check",
      label: "Book a Session",
      desc: "Reserve a lab slot",
      href: "/myreservations",
      color: "bg-[#EDE9FB] text-[#4A2C8F]",
    },
    {
      icon: "bi-clock-history",
      label: "My Sessions",
      desc: "View session history",
      href: "/mysessions",
      color: "bg-[#FEF9C3] text-[#92400E]",
    },
    {
      icon: "bi-chat-square-quote",
      label: "Testimonial",
      desc: "Share your experience",
      onClick: () => setShowTestimonialModal(true),
      color: "bg-[#ECFDF5] text-[#065F46]",
    },
    {
      icon: "bi-person",
      label: "My Profile",
      desc: "Update your info",
      href: "/myprofile",
      color: "bg-[#FFF1F2] text-[#9F1239]",
    },
  ];

  return (
    <div className="main-div dm-font min-h-screen bg-[#F4F3FF]">
      <Navbar chosen="dashboard" />

      <div className="w-full overflow-auto">

        {/* Top bar */}
        <div className="bg-white border-b border-[#E5E7EB] h-[55px] flex items-center px-6">
          <p className="font-semibold text-lg text-[#1A1033]">Student Dashboard</p>
        </div>

        <div className="p-6 flex flex-col gap-5 max-w-[1200px] mx-auto">

          {/* ── ROW 1: Profile + Right column ── */}
          <div className="flex gap-5 flex-col lg:flex-row">

            {/* Profile card */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-sm w-full lg:w-[340px] flex-shrink-0">

              {/* Banner */}
              <div className="h-[72px] bg-gradient-to-r from-[#2D1B69] to-[#6B46C1] relative">
                <div
                  className="absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
              </div>

              <div className="px-5 pb-5">

                {/* Avatar + sessions */}
                <div className="flex items-end justify-between -mt-8 mb-3 ">
                  <div className=" z-6 w-[64px] h-[64px] rounded-full border-[3px] border-white shadow-md overflow-hidden bg-[#2D1B69] flex items-center justify-center flex-shrink-0">
                    {userInfo?.photo_path ? (
                      <img
                        src={`${SERVER}/static/${userInfo.photo_path}`}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[#F5C518] font-bold text-lg dm-font">
                        {initials}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#F0EEFF] border border-[#DDD6FE] rounded-full px-3 py-1">
                    <span className="w-2 h-2 rounded-full bg-[#6B46C1]" />
                    <span className="text-[0.7rem] font-bold text-[#4A2C8F]">
                      {userInfo?.sessions ?? "—"} sessions left
                    </span>
                  </div>
                </div>

                {/* Name */}
                <p className="dm-font text-[1.05rem] font-bold text-[#1A1033] leading-tight">
                  {userInfo
                    ? `${userInfo.first_name} ${userInfo.middle_name ?? ""} ${userInfo.last_name}`.trim()
                    : "Loading…"}
                </p>
                <p className="text-xs text-gray-400 font-medium mt-0.5 mb-3">
                  ID: {userInfo?.id_num ?? "—"}
                </p>

                {/* Tags */}
                <div className="flex gap-2 flex-wrap mb-4">
                  <span className="text-[0.72rem] font-semibold px-3 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F]">
                    {userInfo?.course ?? "—"}
                  </span>
                  <span className="text-[0.72rem] font-semibold px-3 py-1 rounded-full bg-[#FEF9C3] text-[#92400E]">
                    Year {userInfo?.level ?? "—"}
                  </span>
                </div>

                <div className="h-px bg-[#F3F4F6] mb-4" />

                {/* Details */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EDE9FB] flex items-center justify-center flex-shrink-0">
                      <span className="bi bi-envelope text-[#6B46C1] text-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[0.65rem] text-gray-400 uppercase tracking-wide font-semibold">Email</p>
                      <p className="text-[0.82rem] font-medium text-[#1A1033] truncate">{userInfo?.email ?? "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EDE9FB] flex items-center justify-center flex-shrink-0">
                      <span className="bi bi-house text-[#6B46C1] text-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[0.65rem] text-gray-400 uppercase tracking-wide font-semibold">Address</p>
                      <p className="text-[0.82rem] font-medium text-[#1A1033] truncate">{userInfo?.address ?? "—"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Quick Actions + Announcements */}
            <div className="flex flex-col gap-5 flex-1 min-w-0">

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {quickActions.map((action, i) =>
                    action.onClick ? (
                      <button
                        key={i}
                        onClick={action.onClick}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#F3F4F6] hover:border-[#DDD6FE] hover:bg-[#F9F8FF] transition-all text-center group"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                          <span className={`bi ${action.icon} text-lg`} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1A1033] group-hover:text-[#4A2C8F] transition-colors">
                            {action.label}
                          </p>
                          <p className="text-[0.68rem] text-gray-400 mt-0.5">{action.desc}</p>
                        </div>
                      </button>
                    ) : (
                      <a
                        key={i}
                        href={action.href}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[#F3F4F6] hover:border-[#DDD6FE] hover:bg-[#F9F8FF] transition-all text-center group"
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                          <span className={`bi ${action.icon} text-lg`} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1A1033] group-hover:text-[#4A2C8F] transition-colors">
                            {action.label}
                          </p>
                          <p className="text-[0.68rem] text-gray-400 mt-0.5">{action.desc}</p>
                        </div>
                      </a>
                    )
                  )}
                </div>
              </div>

              {/* Announcements */}
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm flex-1 overflow-hidden flex flex-col min-h-0">
                <div className="px-5 pt-4 pb-3 border-b border-[#F3F4F6] flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#EDE9FB] flex items-center justify-center">
                      <span className="bi bi-megaphone text-[#6B46C1] text-sm" />
                    </div>
                    <p className="font-semibold text-[#1A1033] text-sm">Announcements</p>
                  </div>
                  {unread.length > 0 && (
                    <span className="text-[0.68rem] font-bold bg-[#2D1B69] text-[#F5C518] px-2.5 py-0.5 rounded-full">
                      {unread.length} new
                    </span>
                  )}
                </div>

                <div className="px-5 py-4 flex flex-col gap-3 overflow-auto flex-1">
                  {announcements.length === 0 ? (
                    <div className="flex flex-col items-center justify-center flex-1 py-10">
                      <span className="bi bi-megaphone text-4xl text-gray-200 mb-2" />
                      <p className="text-sm text-gray-400 font-medium">No announcements yet</p>
                    </div>
                  ) : (
                    announcements.map((item: any) => {
                      const isUnread = unread.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`relative rounded-xl border px-4 py-3 transition-colors duration-150 ${
                            isUnread
                              ? "bg-[#F5F3FF] border-[#DDD6FE]"
                              : "bg-[#FAFAFA] border-[#F3F4F6] hover:bg-[#F9F8FF]"
                          }`}
                        >
                          {isUnread && (
                            <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#6B46C1]" />
                          )}
                          <p className="text-[0.82rem] font-semibold text-[#2D1B69] mb-1 pr-4">
                            {item.title}
                          </p>
                          <p className="text-[0.8rem] text-gray-500 leading-relaxed">{item.body}</p>
                          <p className="text-[0.68rem] text-gray-300 mt-2">
                            {new Date(item.created_at).toLocaleString()}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* ── ROW 2: Rules (collapsed) ── */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-[#F3F4F6] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FB] flex items-center justify-center flex-shrink-0">
                  <span className="bi bi-shield-check text-[#6B46C1]" />
                </div>
                <div>
                  <p className="font-semibold text-[#1A1033] text-sm">Laboratory Rules &amp; Regulations</p>
                  <p className="text-[0.75rem] text-gray-400 mt-0.5">
                    College of Information &amp; Computer Studies
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAllRules(v => !v)}
                className="text-[0.75rem] font-semibold text-[#4A2C8F] hover:underline flex items-center gap-1"
              >
                {showAllRules ? "Show less" : `See all ${rules.length}`}
                <span className={`bi ${showAllRules ? "bi-chevron-up" : "bi-chevron-down"} text-xs`} />
              </button>
            </div>

            <div className="px-6 py-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-4">
                {visibleRules.map((rule, i) => (
                  <div
                    key={i}
                    className="flex gap-3 items-start bg-[#FAFAFA] border border-[#F3F4F6] rounded-xl px-4 py-3 hover:border-[#DDD6FE] hover:bg-[#F5F3FF] transition-colors duration-150"
                  >
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#EDE9FB] text-[#6B46C1] text-[0.8rem] font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-[0.8rem] text-gray-800 leading-relaxed">{rule}</p>
                  </div>
                ))}
              </div>

              {/* Disciplinary notice */}
              <div className="flex gap-3 items-start bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="bi bi-exclamation text-red-500 text-xs font-bold" />
                </div>
                <div>
                  <p className="text-[0.78rem] font-semibold text-red-600 mb-0.5">Disciplinary Action</p>
                  <p className="text-[0.78rem] text-red-400 leading-relaxed">
                    Students who violate laboratory rules may face disciplinary action, including suspension of laboratory privileges depending on the severity of the offense.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* TESTIMONIAL MODAL */}
      {showTestimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-[#E5E7EB] overflow-hidden">

            <div className="px-6 py-4 border-b border-[#F3F4F6]">
              <p className="text-lg font-bold text-[#1A1033]">Share Your Experience</p>
              <p className="text-sm text-gray-400 mt-1">Tell us about your laboratory experience</p>
            </div>

            <div className="p-6">
              <textarea
                value={testimonial}
                onChange={(e) => setTestimonial(e.target.value)}
                placeholder="Write your testimonial here..."
                className="w-full h-[160px] border border-[#E5E7EB] rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#6B46C1]"
              />
            </div>

            <div className="px-6 py-4 border-t border-[#F3F4F6] flex justify-end gap-3">
              <button
                onClick={() => setShowTestimonialModal(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={submitTestimonial}
                disabled={submittingTestimonial || !testimonial.trim()}
                className="px-5 py-2 rounded-lg bg-[#4A2C8F] hover:bg-[#3A2270] text-white text-sm font-semibold disabled:opacity-50"
              >
                {submittingTestimonial ? "Submitting..." : "Submit"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}