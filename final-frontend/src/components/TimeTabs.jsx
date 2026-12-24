const TABS = [
  { key: "live", label: "Live" },
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
];

export default function TimeTabs({ active, onChange }) {
  return (
    <div className="flex gap-1 bg-[#12171F] border border-[#232B37] rounded-lg p-1 w-fit">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
            active === tab.key
              ? "bg-[#161C26] text-[#E7ECF3]"
              : "text-[#7C8798] hover:text-[#E7ECF3]"
          }`}
        >
          {tab.key === "live" && active === tab.key && (
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#35D0BA] pulse-dot mr-2 align-middle" />
          )}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
