import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { IconArrow } from "../components/icons";
import RouteMap from "../components/RouteMap";
import { api } from "../api";

export default function ListingDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const [L, setL] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listing(id).then(setL).catch(() => setL(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (!L) return <div className="empty">{t("listing.empty")} <Link to="/listings">{t("listing.nav")}</Link></div>;

  const stars = "★".repeat(Math.round(L.owner_rating || 0)) + "☆".repeat(5 - Math.round(L.owner_rating || 0));

  return (
    <>
      {/* Толгой зураг */}
      <div className="detail-hero">
        <img src={L.cover_image || "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=1400"} alt={L.title} />
        <div className="detail-hero-text">
          <div className="container">
            <span className="card-badge" style={{ position: "static", display: "inline-block", marginBottom: 10 }}>
              {t(`listing.type_${L.trip_type}`)}
            </span>
            <h1>{L.title}</h1>
          </div>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <Link to="/listings" className="muted" style={{ fontSize: 14, display: "inline-block", marginBottom: 24 }}>← {t("listing.nav")}</Link>

          <div className="detail-grid">
            {/* Зүүн: тайлбар + маршрут + зураг */}
            <div>
              <p style={{ fontSize: 17, lineHeight: 1.7, marginBottom: 32 }}>{L.description}</p>

              {/* Маршрут газрын зураг */}
              <h2 style={{ fontFamily: "var(--display)", fontSize: 26, marginBottom: 16 }}>{t("listing.route")}</h2>
              <RouteMap stops={L.stops} height={380} />

              {/* Маршрутын цэгүүд жагсаалт */}
              {L.stops?.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  {L.stops.map((s, i) => (
                    <div key={s.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                      <span style={{ background: "var(--gold)", color: "var(--night)", width: 26, height: 26, borderRadius: "50%", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 13, flexShrink: 0 }}>{i + 1}</span>
                      <div>
                        <strong>{s.name}</strong>
                        {s.note && <div className="muted" style={{ fontSize: 14 }}>{s.note}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Зургийн цомог */}
              {L.images?.length > 0 && (
                <>
                  <h2 style={{ fontFamily: "var(--display)", fontSize: 26, margin: "36px 0 16px" }}>{t("listing.gallery")}</h2>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
                    {L.images.map((im) => (
                      <div key={im.id} style={{ borderRadius: 14, overflow: "hidden", boxShadow: "var(--sh-sm)" }}>
                        <img src={im.image_url} alt={im.caption || ""} style={{ width: "100%", height: 160, objectFit: "cover" }} loading="lazy" />
                        {im.caption && <div style={{ padding: "8px 12px", fontSize: 13, color: "var(--muted)" }}>{im.caption}</div>}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Баруун: зохион байгуулагч + үнэ */}
            <div>
              <div className="booking-box">
                <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 4 }}>{t("listing.organizer")}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <img src={L.owner_avatar || "https://i.pravatar.cc/100?img=5"} alt={L.owner_name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{L.owner_name}</div>
                    <div style={{ color: "var(--gold)", fontSize: 14 }}>{stars}</div>
                  </div>
                </div>

                {L.owner_languages && <InfoLine label={t("guide.languages")} value={L.owner_languages} />}
                <InfoLine label={t("listing.days")} value={`${L.days} ${t("listing.days")}`} />
                {L.owner_phone && <InfoLine label={t("listing.contact")} value={L.owner_phone} />}

                <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: "var(--muted)", fontSize: 14 }}>{t("detail.total")}</span>
                  <span style={{ fontFamily: "var(--display)", fontSize: 28, fontWeight: 600 }}>
                    {L.price ? Number(L.price).toLocaleString() + "₮" : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoLine({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", fontSize: 14.5 }}>
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <span style={{ fontWeight: 600, textAlign: "right" }}>{value}</span>
    </div>
  );
}
