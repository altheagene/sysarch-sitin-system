/* Left panel shared by /login and /register.
   Deliberately quiet (narrow, flat gradient, no motion) so attention stays on the form. */
const TOOLS = ["vscode", "visualstudio", "mysql", "cisco", "chrome"];

export default function Side() {
  return (
    <aside className="hidden lg:flex lg:w-[40%] xl:w-[38%] shrink-0 relative overflow-hidden text-white bg-gradient-to-b from-[#1C0F45] to-[#24125A]">
      {/* faint grid */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.9)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_top,black_10%,transparent_80%)]"
      />

      <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-12">
        <p className="m-0 text-[0.8rem] font-semibold text-white/60">CCS Sit-In Monitoring System</p>

        <div>
          <i className="bi bi-mortarboard-fill text-[#F5C424] text-[1.6rem] block mb-5" aria-hidden />
          <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.9rem] xl:text-[2.2rem] font-semibold leading-[1.2] tracking-[-0.01em] text-white/95 m-0 max-w-[360px]">
            Learn, build and code in the CCS labs.
          </h2>
          <p className="m-0 mt-4 text-[0.95rem] leading-relaxed text-white/60 max-w-[340px]">
            Reserve a workstation, keep track of your sit-ins and earn reward points.
          </p>

          <div className="flex items-center gap-3 mt-9">
            <div className="flex">
              {TOOLS.map((t, i) => (
                <span key={t} className={`w-8 h-8 rounded-full bg-white border-2 border-[#1F1050] flex items-center justify-center ${i ? "-ml-2" : ""}`}>
                  <img src={`/logos/${t}.svg`} alt="" className="w-4 h-4" />
                </span>
              ))}
            </div>
            <p className="m-0 text-[0.82rem] text-white/55 leading-snug">Industry tools in every lab</p>
          </div>
        </div>

        <p className="text-[0.76rem] text-white/40 m-0">© {new Date().getFullYear()} College of Computer Studies, University of Cebu</p>
      </div>
    </aside>
  );
}
