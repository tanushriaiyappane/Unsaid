import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Users, Clock, Activity, MapPin, Search, Menu, Bell, HelpCircle, Settings, User, Zap, ChevronRight } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [kiroInsight, setKiroInsight] = useState("Kiro is analyzing live telemetry...");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const BUS_ID = "27a28c01-2ae2-4a7a-b482-a79cc739f1b6";

  useEffect(() => {
    const apiInterval = setInterval(async () => {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/bus-history/${BUS_ID}`);
        if (res.data.data.length > 0) {
          setData(res.data.data[0]);
          setHistory(res.data.data.slice(0, 8));
        }
      } catch (e) { console.error("Sync Error:", e); }
    }, 2000);
    return () => clearInterval(apiInterval);
  }, []);

  const fetchKiroInsight = async () => {
    setIsAnalyzing(true);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/kiro-insight/${BUS_ID}`);
      setKiroInsight(res.data.insight);
    } catch (e) { setKiroInsight("Model invocation error. Check IAM permissions."); }
    setIsAnalyzing(false);
  };

  if (!data) return <div className="p-20 text-center font-sans text-gray-500">Loading AWS Management Console...</div>;

  return (
    <div className="min-h-screen bg-[#f2f3f3] font-sans text-[#16191f]">
      {/* --- AWS GLOBAL NAV --- */}
      <nav className="bg-[#232f3e] h-12 flex items-center justify-between px-4 sticky top-0 z-[3000]">
        <div className="flex items-center gap-4">
          <Menu className="text-white cursor-pointer" size={20} />
          <div className="flex items-center gap-2">
            <Shield className="text-[#ff9900]" size={24} fill="#ff9900" />
            <span className="text-white font-bold text-sm tracking-tight">Safe-Trans <span className="font-normal text-gray-400 text-xs">| RTO Command</span></span>
          </div>
          <div className="ml-4 bg-[#16191f] border border-gray-600 rounded px-3 py-1 flex items-center gap-2 w-80">
            <Search size={14} className="text-gray-400" />
            <input className="bg-transparent text-xs text-white outline-none w-full" placeholder="Search for buses, routes, or alerts" />
          </div>
        </div>
        <div className="flex items-center gap-5 text-gray-300">
          <Zap size={18} /> <Bell size={18} /> <Settings size={18} /> <HelpCircle size={18} />
          <div className="flex items-center gap-2 border-l border-gray-600 pl-4">
            <span className="text-xs font-bold text-white uppercase tracking-tight">Puducherry (us-east-1)</span>
            <User size={18} />
          </div>
        </div>
      </nav>

      {/* --- SUB HEADER --- */}
      <div className="bg-white border-b border-gray-300 px-8 py-4 flex justify-between items-center shadow-sm">
        <div>
          <h2 className="text-2xl font-bold">Bus Instance: {data.bus_number}</h2>
          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
            <span className="text-blue-600 font-bold hover:underline cursor-pointer">Fleet Management</span> 
            <ChevronRight size={12} /> 
            <span className="text-blue-600 font-bold hover:underline cursor-pointer">Region: Puducherry</span> 
            <ChevronRight size={12} /> 
            <span>{BUS_ID}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-400 px-4 py-1.5 rounded font-bold text-sm hover:bg-gray-50">Actions</button>
          <button className="bg-[#ff9900] text-white px-4 py-1.5 rounded font-bold text-sm hover:bg-[#ec7211]">Refresh Data</button>
        </div>
      </div>

      <main className="p-8 max-w-[1400px] mx-auto grid grid-cols-12 gap-6">
        
        {/* --- LEFT: METRICS & AI --- */}
        <div className="col-span-4 space-y-6">
          <div className="bg-white border border-gray-300 rounded-sm shadow-sm">
            <div className="px-5 py-3 border-b border-gray-200 bg-gray-50/50">
              <h3 className="text-sm font-bold">Instance Telemetry</h3>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-gray-500 uppercase">Risk Level</span>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${data.risk_score > 60 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                  {data.risk_score > 60 ? 'Unhealthy' : 'Healthy'}
                </span>
              </div>
              <p className={`text-5xl font-light tracking-tighter ${data.risk_score > 60 ? 'text-red-600' : 'text-gray-900'}`}>{Math.round(data.risk_score)}%</p>
              <div className="mt-8 space-y-4">
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-sm text-gray-600">Standing Count</span>
                  <span className="text-sm font-bold font-mono">{data.standing_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Seated Count</span>
                  <span className="text-sm font-bold font-mono">{data.seated_count}</span>
                </div>
              </div>
            </div>
          </div>

          {/* BEDROCK AI SECTION */}
          <div className="bg-white border border-gray-300 rounded-sm shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="bg-blue-600 w-1.5 h-4 rounded-full"></div>
                <h3 className="text-sm font-bold">Amazon Bedrock Analysis (Kiro)</h3>
              </div>
              <span className="text-[10px] text-gray-400 font-mono tracking-tighter">Claude-3-Haiku</span>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-700 leading-relaxed mb-6 font-medium italic border-l-4 border-blue-500 pl-4 py-1">
                {isAnalyzing ? "Invoking model endpoint..." : `"${kiroInsight}"`}
              </p>
              <button onClick={fetchKiroInsight} disabled={isAnalyzing}
                className="w-full bg-[#0073bb] text-white py-2 rounded text-sm font-bold hover:bg-[#005a96] transition-colors">
                {isAnalyzing ? "Processing..." : "Generate AI Insight"}
              </button>
            </div>
          </div>
        </div>

        {/* --- RIGHT: MAP & LOGS --- */}
        <div className="col-span-8 space-y-6">
          <div className="bg-white border border-gray-300 rounded-sm shadow-sm h-[400px] overflow-hidden p-1 relative">
            <div className="absolute top-4 left-4 z-[1000] bg-white border border-gray-300 px-3 py-1 text-[10px] font-bold rounded shadow-sm">
              LAT: {data.latitude} | LNG: {data.longitude}
            </div>
            <MapContainer center={[data.latitude, data.longitude]} zoom={15} className="h-full w-full grayscale-[0.2]">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[data.latitude, data.longitude]} />
            </MapContainer>
          </div>

          <div className="bg-white border border-gray-300 rounded-sm shadow-sm">
            <div className="px-5 py-3 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-bold">CloudWatch Events (Latest Logs)</h3>
            </div>
            <table className="w-full text-left">
              <thead className="bg-gray-100/50 text-[10px] text-gray-500 font-bold uppercase border-b border-gray-200">
                <tr>
                  <th className="px-6 py-2">Timestamp</th>
                  <th className="px-6 py-2">Event Type</th>
                  <th className="px-6 py-2">Risk Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {history.map((log, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-mono text-xs">{new Date(log.created_at).toLocaleTimeString()}</td>
                    <td className="px-6 py-3">
                      <span className={log.standing_count > 0 ? 'text-red-600 font-bold' : 'text-gray-900'}>
                        {log.standing_count > 0 ? `Alert: Overcrowding Detected` : 'Monitoring Active'}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-mono">{log.risk_score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;