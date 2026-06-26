import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";

// Дугаартай улаан тэмдэглэгээ
function numberedIcon(n) {
  return L.divIcon({
    className: "route-marker",
    html: `<div style="
      background:#d9a441;color:#0e1a2b;width:30px;height:30px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;font-weight:800;
      font-size:14px;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);
    ">${n}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

export default function RouteMap({ stops, height = 360 }) {
  const valid = (stops || []).filter((s) => s.lat != null && s.lng != null);

  if (valid.length === 0) {
    return (
      <div className="empty" style={{ padding: 30, border: "2px dashed var(--line)", borderRadius: 16 }}>
        Газрын зураг дээр харуулах цэг алга байна.
      </div>
    );
  }

  const positions = valid.map((s) => [Number(s.lat), Number(s.lng)]);
  const center = [
    positions.reduce((a, p) => a + p[0], 0) / positions.length,
    positions.reduce((a, p) => a + p[1], 0) / positions.length,
  ];

  return (
    <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "var(--sh-sm)" }}>
      <MapContainer center={center} zoom={5} style={{ height, width: "100%" }} scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {positions.length > 1 && (
          <Polyline positions={positions} pathOptions={{ color: "#d9a441", weight: 3, dashArray: "8 8" }} />
        )}
        {valid.map((s, i) => (
          <Marker key={s.id || i} position={[Number(s.lat), Number(s.lng)]} icon={numberedIcon(i + 1)}>
            <Popup>
              <strong>{i + 1}. {s.name}</strong>
              {s.note && <><br />{s.note}</>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
