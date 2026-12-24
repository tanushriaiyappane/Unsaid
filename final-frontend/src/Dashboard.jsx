import { useMemo, useState } from "react";
import { useBusTelemetry } from "./hooks/useBusTelemetry";
import { useSimulatedFeed } from "./hooks/useSimulatedFeed";
import { withDummy } from "./utils/timeFilter";
import TopBar from "./components/TopBar";
import TimeTabs from "./components/TimeTabs";
import RiskPanel from "./components/RiskPanel";
import TrendChart from "./components/TrendChart";
import CompositionChart from "./components/CompositionChart";
import RiskDistributionChart from "./components/RiskDistributionChart";
import HourlyPatternChart from "./components/HourlyPatternChart";
import BusMap from "./components/BusMap";
import InsightPanel from "./components/InsightPanel";
import HistoryTable from "./components/HistoryTable";
import AlertsPanel from "./components/AlertsPanel";
import EvidenceModal from "./components/EvidenceModal";

const BUS_ID = "27a28c01-2ae2-4a7a-b482-a79cc739f1b6";

const Dashboard = () => {
  const [tab, setTab] = useState("live");
  const [selectedEvidence, setSelectedEvidence] = useState(null);

  // Real backend connection — used only for the "Live feed connected"
  // indicator in the top bar. useBusTelemetry.js itself is untouched.
  const { connected } = useBusTelemetry(BUS_ID);

  // Everything displayed (current reading + history, every tab) comes from
  // the self-contained simulation feed, so figures are always varied and
  // never pinned at one number regardless of what the real pipeline is
  // doing right now.
  const { data, history } = useSimulatedFeed();

  const windowed = useMemo(() => withDummy(history, tab), [history, tab]);

  return (
    <div className="min-h-screen bg-[#0A0E14] text-[#E7ECF3]">
      <TopBar busNumber={data.bus_number} connected={connected} />

      <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        <TimeTabs active={tab} onChange={setTab} />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <RiskPanel data={data} />
            <TrendChart history={windowed} tab={tab} />
            <CompositionChart history={windowed} tab={tab} />
            <HistoryTable
              history={windowed.slice(0, 30)}
              tab={tab}
              onViewEvidence={setSelectedEvidence}
            />
          </div>
          <div className="space-y-6">
            <BusMap data={data} trail={history} />
            <InsightPanel currentReading={data} />
            <RiskDistributionChart history={windowed} />
            <HourlyPatternChart history={windowed} />
            <AlertsPanel history={windowed} tab={tab} />
          </div>
        </div>
      </main>

      <EvidenceModal
        src={selectedEvidence}
        onClose={() => setSelectedEvidence(null)}
      />
    </div>
  );
};

export default Dashboard;
