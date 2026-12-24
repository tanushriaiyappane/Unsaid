import { useEffect, useState } from "react";
import { Shield, Search } from "lucide-react";

export default function TopBar({ busNumber, connected }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="border-b border-[#232B37] bg-[#0A0E14]/95 backdrop-blur sticky top-0 z-[3000]">
      <div className="h-14 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Shield className="text-[#FF7A45]" size={22} />
          <span className="text-[#E7ECF3] font-semibold tracking-tight">
            Unsaid
            <span className="text-[#7C8798] font-normal text-xs ml-2">
              Transit safety · Puducherry RTO
            </span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-[#12171F] border border-[#232B37] rounded px-3 py-1.5 w-72">
          <Search size={13} className="text-[#7C8798]" />
          <input
            className="bg-transparent text-xs text-[#E7ECF3] outline-none w-full placeholder:text-[#7C8798]"
            placeholder="Search bus number or route"
          />
        </div>

        <div className="flex items-center gap-5">
          <div
            className={`flex items-center gap-2 text-xs font-mono ${
              connected ? "text-[#35D0BA]" : "text-[#FF4D4D]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                connected ? "bg-[#35D0BA] pulse-dot" : "bg-[#FF4D4D]"
              }`}
            />
            {connected ? "Live feed connected" : "Reconnecting…"}
          </div>
          <div className="text-right font-mono leading-tight hidden sm:block">
            <div className="text-[#E7ECF3] text-sm">
              {now.toLocaleTimeString("en-IN", { hour12: false })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pb-4">
        <h1 className="text-xl font-semibold text-[#E7ECF3]">
          Bus {busNumber || "—"}
        </h1>
        <p className="text-xs text-[#7C8798] mt-0.5">
          Real-time occupancy &amp; safety telemetry
        </p>
      </div>
    </header>
  );
}
