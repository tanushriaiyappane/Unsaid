import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import { riskTone } from "../utils/timeFilter";

const TONE_HEX = { danger: "#FF4D4D", caution: "#F2C94C", safe: "#35D0BA", muted: "#7C8798" };

function busIcon(tone) {
  const color = TONE_HEX[tone];
  return L.divIcon({
    className: "",
    html: `<div style="
      width:16px;height:16px;border-radius:50%;
      background:${color};border:2px solid #0A0E14;
      box-shadow:0 0 0 4px ${color}33;
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

// No API key involved (CARTO's free tile set), so there's no "insert your
// key" watermark to worry about — this is a fully working map out of the
// box. The trail line just traces recent reading positions for visual life.
export default function BusMap({ data, trail = [] }) {
  if (!data?.latitude || !data?.longitude) {
    return (
      <div className="border border-[#232B37] rounded-lg bg-[#12171F] h-[360px] flex items-center justify-center">
        <p className="text-sm text-[#7C8798]">Waiting for GPS fix…</p>
      </div>
    );
  }

  const tone = riskTone(data.risk_score);
  const trailPositions = trail
    .filter((r) => r.latitude && r.longitude)
    .slice(0, 20)
    .map((r) => [r.latitude, r.longitude]);

  return (
    <div className="border border-[#232B37] rounded-lg bg-[#12171F] overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-sm font-semibold text-[#E7ECF3]">Position</h2>
        <p className="text-xs text-[#7C8798]">Updates every 2 seconds</p>
      </div>
      <div className="h-[300px]">
        <MapContainer
          center={[data.latitude, data.longitude]}
          zoom={15}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution="&copy; OpenStreetMap &copy; CARTO"
          />
          {trailPositions.length > 1 && (
            <Polyline positions={trailPositions} pathOptions={{ color: "#35D0BA", weight: 2, opacity: 0.5 }} />
          )}
          <Marker position={[data.latitude, data.longitude]} icon={busIcon(tone)}>
            <Popup>
              {data.bus_number || "Bus"} — {Math.round(data.risk_score ?? 0)}% risk
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
