import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { IconArrow } from "../components/icons";
import { api } from "../api";

const TYPE_COLOR = {
  horse: "var(--steppe, #5a7d4f)",
  desert_car: "var(--amber)",
  camp: "var(--azure)",
  hiking: "var(--deep)",
  cultural: "var(--gold)",
  other: "var(--muted)",
};

export default function Listings() {
  const { t } = useLang();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listings().then(setListings).catch(() => setListings([])).finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t("listing.nav")}</span>
          <h2>{t("listing.title")}</h2>
          <p>{t("listing.sub")}</p>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : listings.length === 0 ? (
          <div className="empty">{t("listing.empty")}</div>
        ) : (
          <div className="grid">
            {listings.map((l, i) => (
              <Link to={`/listings/${l.id}`} key={l.id} className="card reveal" style={{ animationDelay: `${0.05 + i * 0.08}s` }}>
                <div className="card-img">
                  <img src={l.cover_image || "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=900"} alt={l.title} loading="lazy" />
                  <span className="card-badge" style={{ background: TYPE_COLOR[l.trip_type], color: "#fff" }}>
                    {t(`listing.type_${l.trip_type}`)}
                  </span>
                </div>
                <div className="card-body">
                  <span className="card-region">{l.owner_name}</span>
                  <h3 className="card-title">{l.title}</h3>
                  <p className="card-desc">{l.description?.slice(0, 90)}{l.description?.length > 90 ? "…" : ""}</p>
                  <div className="card-foot">
                    <span className="card-price">{l.price ? Number(l.price).toLocaleString() + "₮" : "—"}</span>
                    <span className="muted" style={{ fontSize: 13 }}>{l.days} {t("listing.days")}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
