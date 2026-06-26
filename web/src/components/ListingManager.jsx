import { useState, useEffect } from "react";
import { api } from "../api";
import { useLang } from "../i18n/LanguageContext";
import RouteMap from "./RouteMap";

const TRIP_TYPES = ["horse", "desert_car", "camp", "hiking", "cultural", "other"];

export default function ListingManager() {
  const { t } = useLang();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState(null);

  // Формын төлөв
  const [form, setForm] = useState({ title: "", trip_type: "horse", description: "", price: "", days: 1, cover_image: "" });
  const [stops, setStops] = useState([]);
  const [images, setImages] = useState([]);

  function load() {
    return api.myListings().then(setListings).catch(() => setListings([]));
  }
  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  function setF(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  // Цэг
  function addStop() { setStops((s) => [...s, { name: "", lat: "", lng: "", note: "" }]); }
  function setStop(i, k, v) { setStops((s) => s.map((x, j) => j === i ? { ...x, [k]: v } : x)); }
  function rmStop(i) { setStops((s) => s.filter((_, j) => j !== i)); }

  // Зураг
  function addImage() { setImages((s) => [...s, { image_url: "", caption: "" }]); }
  function setImg(i, k, v) { setImages((s) => s.map((x, j) => j === i ? { ...x, [k]: v } : x)); }
  function rmImg(i) { setImages((s) => s.filter((_, j) => j !== i)); }

  // Урьдчилан харах цэгүүд (тоо болгох)
  const previewStops = stops
    .filter((s) => s.lat && s.lng)
    .map((s) => ({ ...s, lat: Number(s.lat), lng: Number(s.lng) }));

  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    if (!form.title) { setMsg({ type: "err", text: t("listing.form_title") }); return; }
    try {
      await api.createListing({
        ...form,
        price: form.price ? Number(form.price) : null,
        days: Number(form.days),
        stops: stops.filter((s) => s.name).map((s) => ({
          name: s.name, lat: s.lat ? Number(s.lat) : null, lng: s.lng ? Number(s.lng) : null, note: s.note,
        })),
        images: images.filter((im) => im.image_url),
      });
      setMsg({ type: "ok", text: t("listing.saved") });
      setForm({ title: "", trip_type: "horse", description: "", price: "", days: 1, cover_image: "" });
      setStops([]); setImages([]); setShowForm(false);
      load();
    } catch (e) { setMsg({ type: "err", text: e.message }); }
  }

  async function remove(id) {
    if (!confirm(t("listing.delete_confirm"))) return;
    try { await api.deleteListing(id); load(); } catch (e) { alert(e.message); }
  }

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <button className="btn btn-primary" style={{ marginBottom: 24 }} onClick={() => setShowForm((s) => !s)}>
        {showForm ? t("listing.cancel") : "+ " + t("listing.create")}
      </button>

      {msg && <div className={msg.type === "ok" ? "info-box" : "error-box"}>{msg.text}</div>}

      {showForm && (
        <div className="card" style={{ padding: 28, marginBottom: 32 }}>
          <div className="route-form-grid">
            {/* Зүүн: форм */}
            <div>
              <form onSubmit={submit}>
                <div className="field">
                  <label>{t("listing.form_title")}</label>
                  <input value={form.title} onChange={(e) => setF("title", e.target.value)} required />
                </div>
                <div className="row-2">
                  <div className="field">
                    <label>{t("listing.form_type")}</label>
                    <select value={form.trip_type} onChange={(e) => setF("trip_type", e.target.value)}>
                      {TRIP_TYPES.map((tp) => <option key={tp} value={tp}>{t(`listing.type_${tp}`)}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>{t("listing.form_days")}</label>
                    <input type="number" min="1" value={form.days} onChange={(e) => setF("days", e.target.value)} />
                  </div>
                </div>
                <div className="row-2">
                  <div className="field">
                    <label>{t("listing.form_price")}</label>
                    <input type="number" value={form.price} onChange={(e) => setF("price", e.target.value)} />
                  </div>
                  <div className="field">
                    <label>{t("listing.form_cover")}</label>
                    <input value={form.cover_image} onChange={(e) => setF("cover_image", e.target.value)} placeholder="https://..." />
                  </div>
                </div>
                <div className="field">
                  <label>{t("listing.form_desc")}</label>
                  <textarea value={form.description} onChange={(e) => setF("description", e.target.value)} rows={3}
                    style={{ width: "100%", padding: "12px 14px", borderRadius: "var(--r-sm)", border: "1.5px solid var(--line)", fontSize: 15, fontFamily: "inherit", resize: "vertical", background: "var(--white)" }} />
                </div>

                {/* Маршрутын цэгүүд */}
                <div style={{ marginTop: 18, marginBottom: 10, fontWeight: 700, fontSize: 14 }}>{t("listing.form_stops")}</div>
                {stops.map((s, i) => (
                  <div key={i} style={{ background: "var(--cream-2)", borderRadius: 10, padding: 12, marginBottom: 8 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                      <span style={{ background: "var(--gold)", color: "var(--night)", width: 22, height: 22, borderRadius: "50%", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{i + 1}</span>
                      <input value={s.name} onChange={(e) => setStop(i, "name", e.target.value)} placeholder={t("listing.stop_name")} style={{ flex: 1, padding: "7px 10px", borderRadius: 6, border: "1.5px solid var(--line)", fontSize: 14 }} />
                      <button type="button" onClick={() => rmStop(i)} className="btn btn-outline btn-sm" style={{ padding: "4px 9px", color: "var(--amber)" }}>✕</button>
                    </div>
                    <div className="row-2">
                      <input value={s.lat} onChange={(e) => setStop(i, "lat", e.target.value)} placeholder={t("listing.stop_lat")} style={{ padding: "7px 10px", borderRadius: 6, border: "1.5px solid var(--line)", fontSize: 13 }} />
                      <input value={s.lng} onChange={(e) => setStop(i, "lng", e.target.value)} placeholder={t("listing.stop_lng")} style={{ padding: "7px 10px", borderRadius: 6, border: "1.5px solid var(--line)", fontSize: 13 }} />
                    </div>
                  </div>
                ))}
                <button type="button" onClick={addStop} className="btn btn-outline btn-sm" style={{ marginBottom: 16 }}>+ {t("listing.add_stop")}</button>

                {/* Зургууд */}
                <div style={{ marginTop: 8, marginBottom: 10, fontWeight: 700, fontSize: 14 }}>{t("listing.form_images")}</div>
                {images.map((im, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <input value={im.image_url} onChange={(e) => setImg(i, "image_url", e.target.value)} placeholder={t("listing.image_url")} style={{ flex: 1, padding: "8px 10px", borderRadius: 6, border: "1.5px solid var(--line)", fontSize: 13 }} />
                    <button type="button" onClick={() => rmImg(i)} className="btn btn-outline btn-sm" style={{ padding: "4px 9px", color: "var(--amber)" }}>✕</button>
                  </div>
                ))}
                <button type="button" onClick={addImage} className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>+ {t("listing.add_image")}</button>

                <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>{t("listing.save")}</button>
              </form>
            </div>

            {/* Баруун: газрын зураг урьдчилан харах */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>{t("listing.map_preview")}</label>
              {previewStops.length > 0 ? (
                <RouteMap stops={previewStops} height={320} />
              ) : (
                <div className="empty" style={{ padding: 30, border: "2px dashed var(--line)", borderRadius: 16 }}>
                  {t("listing.preview_hint")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Миний зарууд */}
      {listings.length === 0 ? (
        <div className="empty">{t("listing.no_listings")}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {listings.map((l) => (
            <div key={l.id} className="card" style={{ flexDirection: "row", alignItems: "center", padding: 16, gap: 16 }}>
              {l.cover_image && <img src={l.cover_image} alt={l.title} style={{ width: 110, height: 80, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} />}
              <div style={{ flex: 1 }}>
                <span className="card-region">{t(`listing.type_${l.trip_type}`)}</span>
                <h3 style={{ fontFamily: "var(--display)", fontSize: 19 }}>{l.title}</h3>
                <p className="muted" style={{ fontSize: 14 }}>{l.days} {t("listing.days")} · {l.stop_count} {t("listing.route")} · {l.price ? Number(l.price).toLocaleString() + "₮" : ""}</p>
              </div>
              <span className={`status-pill ${l.status}`}>{l.status === "active" ? t("admin.status_active") : t("admin.status_hidden")}</span>
              <button className="btn btn-outline btn-sm" onClick={() => remove(l.id)}>{t("listing.delete")}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
