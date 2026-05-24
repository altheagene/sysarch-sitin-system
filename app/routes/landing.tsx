import { Link } from "react-router";
import {useState, useEffect} from 'react';
import SERVER from "../config";

export default function Landing() {
  const avatars = ["JS", "MR", "AL", "+"];
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${SERVER}/api/leaderboard`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => setLeaderboard(data.leaderboard || []))
      .catch(() => setLeaderboard([]));
  }, []);

  useEffect(() => {
    fetch(`${SERVER}/api/testimonials`)
      .then(res => res.json())
      .then(data => setTestimonials(data.testimonials || []))
      .catch(() => setTestimonials([]));

  }, []);


  return (
    <div className="font-['DM_Sans',sans-serif] bg-white min-h-screen overflow-x-hidden">

      <nav className="fixed top-0 left-0 right-0 z-50 h-[68px] flex items-center justify-between px-6 bg-white/95 backdrop-blur-md border-b border-gray-200">

        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <div className="w-9 h-9 rounded-[9px] flex items-center justify-center flex-shrink-0">
            <img src="/images/ccs_logo.png" alt="CCS logo" className="h-[40px] w-auto" />
          </div>
          <span className=" text-[1.25rem] font-bold text-[#1A1033]">
            CCS<span className="text-[#6B46C1] ml-[0.5rem]">Sit-In Monitoring System</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="px-5 py-[7px] border-[1.5px] border-[#2D1B69] rounded-lg text-[0.875rem] font-semibold text-[#2D1B69] no-underline transition-all duration-200 hover:bg-[#2D1B69] hover:text-white"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-[7px] bg-[#2D1B69] text-white rounded-lg text-[0.875rem] font-semibold no-underline shadow-[0_2px_10px_rgba(45,27,105,0.3)] transition-all duration-200 hover:bg-[#4A2C8F]"
          >
            Register
          </Link>
        </div>
      </nav>


      <section className="min-h-screen bg-[#EEEAF8] flex items-center pt-[68px]">

        <div className="w-full px-6 md:px-14 py-20 flex-1">

          {/* Eyebrow pill */}
          <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full py-[5px] pl-[7px] pr-4 mb-8 shadow-[0_2px_8px_rgba(45,27,105,0.08)]">
            <div className="w-[22px] h-[22px] bg-[#2D1B69] rounded-full flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="#F5C518" strokeWidth={2.5} className="w-[11px] h-[11px]">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-[0.7rem] font-semibold text-[#6B46C1] tracking-[0.13em] uppercase">
              Academic Laboratory Management
            </span>
          </div>

          {/* Heading */}
          <h1 className=" font-bold text-[#1A1033] leading-[1.12] mb-8">
            <span className="block text-[3rem] md:text-[3.5rem]">Seamless</span>
            <span className="block text-[3rem] md:text-[3.5rem] text-[#6B46C1] italic">Sit-In Access</span>
            <span className="block text-[3rem] md:text-[3.5rem]">
              for{" "}
              <span className="relative inline-block">
                Everyone
                <span className="absolute left-0 -bottom-[3px] w-full h-[5px] bg-[#F5C518] rounded-[2px]" />
              </span>
            </span>
          </h1>

          {/* Description */}
          <p className="text-[1.05rem] text-gray-500 font-light leading-[1.75] max-w-[520px] mb-12">
           Streamlines how students, faculty, and administrators
            request, approve, and monitor laboratory sit-in sessions — all in
            one place.
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-6 flex-wrap mb-14">
            <Link
              to="/register"
              className="group relative inline-flex items-center gap-2.5 px-7 py-[13px] bg-[#2D1B69] text-white rounded-xl no-underline font-semibold text-[0.95rem] shadow-[0_4px_20px_rgba(45,27,105,0.35)] overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(45,27,105,0.45)]"
            >
              <span className="absolute inset-0 bg-gradient-to-br from-[rgba(245,197,24,0.18)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
              <span className="relative z-10 w-2 h-2 rounded-full bg-[#F5C518] flex-shrink-0" />
              <span className="relative z-10">Get Started</span>
            </Link>
           
          </div>

          {/* Trust row */}
          <div className="flex items-center gap-3">
            <div className="flex">
              {avatars.map((label, i) => (
                <div
                  key={label}
                  className={`w-8 h-8 rounded-full border-2 border-[#EEEAF8] bg-[#EDE9FB] flex items-center justify-center text-[0.68rem] font-bold text-[#2D1B69] flex-shrink-0 ${i > 0 ? "-ml-2" : ""}`}
                >
                  {label}
                </div>
              ))}
            </div>
            <p className="text-[0.82rem] text-gray-500 m-0">
              <strong className="text-[#1A1033] font-semibold">340+ users</strong>{" "}
              already enrolled this semester
            </p>
          </div>
        </div>

        {/* Right: image panel */}
        <div className="hidden md:flex flex-1 items-center justify-center pr-10 py-16 self-stretch">
          <div className="relative w-full max-w-[540px] rounded-[24px] overflow-hidden shadow-[0_24px_64px_rgba(45,27,105,0.22)] rotate-1 hover:rotate-0 transition-transform duration-500">

         
            <div className="absolute inset-0 bg-[#2D1B69]/20 mix-blend-multiply z-10 pointer-events-none rounded-[24px]" />

        
            <div className="absolute top-0 left-0 right-0 h-[5px] bg-gradient-to-r from-[#2D1B69] via-[#6B46C1] to-[#F5C518] z-20" />

            <img
              src="/images/comp_lab.jpg"
              alt="Computer laboratory"
              className="w-full h-full object-cover block max-h-[480px]"
            />

            <div className="absolute bottom-4 left-4 right-4 z-20 bg-white/80 backdrop-blur-md rounded-[14px] px-4 py-3 flex items-center gap-3 shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
              <div className="w-8 h-8 rounded-full bg-[#2D1B69] flex items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="#F5C518" strokeWidth={2.2} className="w-[14px] h-[14px]">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div>
                <p className="text-[0.72rem] font-semibold text-[#1A1033] m-0 leading-none mb-[3px]">CCS Computer Laboratory</p>
                <p className="text-[0.65rem] text-gray-400 m-0 leading-none">Real-time seat monitoring enabled</p>
              </div>
            
            </div>
          </div>
        </div>
      </section>
      
      {/* TESTIMONIALS */}
      <section className="bg-white py-20 px-6 md:px-14">
        <div className="max-w-6xl mx-auto">

          <h2 className="text-2xl md:text-3xl font-bold text-[#1A1033] mb-10">
            What Students Say
          </h2>

          <div className="grid md:grid-cols-3 gap-6">

            {(testimonials.slice(0, 3)).map((t, i) => (
              <div
                key={i}
                className="border border-gray-200 rounded-2xl p-5 bg-[#FAFAFF] hover:shadow-md transition"
              >
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  “{t.message}”
                </p>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#EDE9FB] flex items-center justify-center text-xs font-bold text-[#4A2C8F]">
                    {t.student_name?.[0] ?? "S"}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#1A1033]">
                      {t.student_name ?? "Student"}
                    </p>
                    <p className="text-xs text-gray-400">
                      Lab User
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {testimonials.length === 0 && (
              <p className="text-gray-400 text-sm">
                No testimonials yet.
              </p>
            )}

          </div>
        </div>
      </section>

      {/* LEADERBOARD */}
<section className="bg-[#F4F3FF] py-20 px-6 md:px-14">
  <div className="max-w-6xl mx-auto">

    <h2 className="text-2xl md:text-3xl font-bold text-[#1A1033] mb-10">
      Top Sit-In Students
    </h2>

    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

      {leaderboard.slice(0, 5).map((s, i) => (
        <div
          key={s.id_num}
          className="flex items-center justify-between px-6 py-4 border-b last:border-b-0 hover:bg-[#FAFAFF] transition"
        >

          {/* LEFT SIDE */}
          <div className="flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
              ${
                i === 0
                  ? "bg-yellow-100 text-yellow-700"
                  : i === 1
                  ? "bg-gray-200 text-gray-700"
                  : i === 2
                  ? "bg-orange-100 text-orange-700"
                  : "bg-[#EDE9FB] text-[#4A2C8F]"
              }`}
            >
              #{i + 1}
            </div>

            <div>
              <p className="font-semibold text-[#1A1033]">
                {s.first_name} {s.last_name}
              </p>
              <p className="text-xs text-gray-400">
                {s.course}
              </p>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="text-right">
            <p className="font-bold text-[#4A2C8F] text-lg">
              {s.sit_in_count}
            </p>
            <p className="text-xs text-gray-400">sit-ins</p>
          </div>

        </div>
      ))}

      {leaderboard.length === 0 && (
        <div className="p-6 text-sm text-gray-400">
          No leaderboard data yet.
        </div>
      )}

    </div>
  </div>
</section>
    </div>
  );
}