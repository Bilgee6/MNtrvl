import { useState, useEffect } from "react";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";

export default function AdminListings() {
  const { t } = useLang();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() { return api.adminListings().then(setListings).catch(() => setListings([])); }
  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  async function toggle(l) {
    const next = l.status === "active" ? "hidden" : "active";
    try { await api.adminSetListingStatus(l.id, next); load(); } catch (e) { alert(e.message); }
  }
  async function remove(id) {
    if (!confirm(t("listing.delete_confirm"))) return;
    try { await api.adminDeleteListing(id); load(); } catch (e) { alert(e.message); }
  }

  if (loading) return <div className="spinner" />;
  if (listings.length === 0) return <div className="empty">{t("listing.empty")}</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {listings.map((l) => (
        <div key={l.id} className="card" style={{ flexDirection: "row", alignItems: "center", padding: 16, gap: 16 }}>
          {l.cover_image && <img src={l.cover_image} alt={l.title} style={{ width: 90, height: 66, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />}
          <div style={{ flex: 1 }}>
            <span className="card-region">{t(`listing.type_${l.trip_type}`)} · {l.owner_name}</span>
            <h3 style={{ fontFamily: "var(--display)", fontSize: 18 }}>{l.title}</h3>
            <p className="muted" style={{ fontSize: 13 }}>{l.days} {t("listing.days")} · {l.price ? Number(l.price).toLocaleString() + "₮" : ""}</p>
          </div>
          <span className={`status-pill ${l.status}`}>{l.status === "active" ? t("admin.status_active") : t("admin.status_hidden")}</span>
          <button className="btn btn-outline btn-sm" onClick={() => toggle(l)}>
            {l.status === "active" ? t("admin.hide") : t("admin.show")}
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => remove(l.id)} style={{ color: "var(--amber)" }}>{t("listing.delete")}</button>
        </div>
      ))}
    </div>
  );
}
