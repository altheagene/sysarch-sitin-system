import { Link } from "react-router";

export default function Landing() {
  const avatars = ["JS", "MR", "AL", "+"];

  return (
    <div className="font-['DM_Sans',sans-serif] bg-white min-h-screen overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-[68px] flex items-center justify-between px-6 bg-white/95 backdrop-blur-md border-b border-gray-200">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 no-underline">
          <div className="w-9 h-9 bg-[#2D1B69] rounded-[9px] flex items-center justify-center flex-shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F5C518"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-[18px] h-[18px]"
            >
              <path d="M9 3H5a2 2 0 00-2 2v4" />
              <path d="M21 3h-4" />
              <path d="M21 9V5a2 2 0 00-2-2" />
              <path d="M3 15v4a2 2 0 002 2h4" />
              <path d="M15 21h4a2 2 0 002-2v-4" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <span className="font-['Playfair_Display',serif] text-[1.25rem] font-bold text-[#1A1033]">
            Lab<span className="text-[#6B46C1]">Access</span>
          </span>
        </Link>

        {/* CTA buttons */}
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

      {/* ── HERO ── */}
      <section className="min-h-screen bg-[#EEEAF8] flex items-center pt-[68px]">
        <div className="w-full px-6 md:px-14 py-20">

          {/* Eyebrow pill */}
          <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-full py-[5px] pl-[7px] pr-4 mb-8 shadow-[0_2px_8px_rgba(45,27,105,0.08)]">
            <div className="w-[22px] h-[22px] bg-[#2D1B69] rounded-full flex items-center justify-center flex-shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#F5C518"
                strokeWidth={2.5}
                className="w-[11px] h-[11px]"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-[0.7rem] font-semibold text-[#6B46C1] tracking-[0.13em] uppercase">
              Academic Laboratory Management
            </span>
          </div>

          {/* Heading — 3 lines matching screenshot */}
          <h1 className="font-['Playfair_Display',serif] font-bold text-[#1A1033] leading-[1.12] mb-8">
            {/* Line 1 */}
            <span className="block text-[3rem] md:text-[3.5rem]">
              Seamless
            </span>
            {/* Line 2 — italic purple */}
            <span className="block text-[3rem] md:text-[3.5rem] text-[#6B46C1] italic">
              Sit-In Access
            </span>
            {/* Line 3 — "for Everyone" with yellow bar under "Everyone" */}
            <span className="block text-[3rem] md:text-[3.5rem]">
              for{" "}
              <span className="relative inline-block">
                Everyone
                {/* Yellow underline bar */}
                <span className="absolute left-0 -bottom-[3px] w-full h-[5px] bg-[#F5C518] rounded-[2px]" />
              </span>
            </span>
          </h1>

          {/* Description */}
          <p className="text-[1.05rem] text-gray-500 font-light leading-[1.75] max-w-[520px] mb-12">
            LabAccess streamlines how students, faculty, and administrators
            request, approve, and monitor laboratory sit-in sessions — all in
            one place.
          </p>

          {/* Buttons */}
          <div className="flex items-center gap-6 flex-wrap mb-14">
            {/* Primary */}
            <Link
              to="/register"
              className="group relative inline-flex items-center gap-2.5 px-7 py-[13px] bg-[#2D1B69] text-white rounded-xl no-underline font-semibold text-[0.95rem] shadow-[0_4px_20px_rgba(45,27,105,0.35)] overflow-hidden transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(45,27,105,0.45)]"
            >
              {/* shimmer on hover */}
              <span className="absolute inset-0 bg-gradient-to-br from-[rgba(245,197,24,0.18)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
              {/* yellow dot */}
              <span className="relative z-10 w-2 h-2 rounded-full bg-[#F5C518] flex-shrink-0" />
              <span className="relative z-10">Get Started Free</span>
            </Link>

            {/* Secondary */}
            <Link
              to="/#features"
              className="inline-flex items-center gap-2 text-[0.9rem] font-semibold text-[#2D1B69] no-underline transition-all duration-200 hover:gap-3"
            >
              See how it works
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-[18px] h-[18px]"
              >
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Trust row */}
          <div className="flex items-center gap-3">
            {/* Overlapping avatars */}
            <div className="flex">
              {avatars.map((label, i) => (
                <div
                  key={label}
                  className={`w-8 h-8 rounded-full border-2 border-[#EEEAF8] bg-[#EDE9FB] flex items-center justify-center text-[0.68rem] font-bold text-[#2D1B69] flex-shrink-0 ${
                    i > 0 ? "-ml-2" : ""
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>
            <p className="text-[0.82rem] text-gray-500 m-0">
              <strong className="text-[#1A1033] font-semibold">
                340+ users
              </strong>{" "}
              already enrolled this semester
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}