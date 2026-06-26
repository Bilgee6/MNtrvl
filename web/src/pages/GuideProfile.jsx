import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";
import { useAuth } from "../components/AuthContext";
import LanguageSwitcher from "../components/LanguageSwitcher";
import ListingManager from "../components/ListingManager";

export default function GuideProfile() {
  const { t } = useLang();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.profile()
      .then((p) => { setProfile(p); setForm(p); })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    setMsg(null);
    try {
      const updated = await api.updateProfile({
        name: form.name,
        country: form.country,
        avatar_url: form.avatar_url,
        languages: form.languages,
        experience_years: form.experience_years,
        phone: form.phone,
        bio: form.bio,
      });
      setProfile(updated);
      setForm(updated);
      setEditing(false);
      setMsg({ type: "ok", text: t("guide.saved") });
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    }
  }

  if (loading) return <div className="spinner" />;
  if (!profile) return <div className="empty">{t("guide.no_bio")}</div>;

  // Од үнэлгээ харуулах
  const stars = "★".repeat(Math.round(profile.rating || 0)) + "☆".repeat(5 - Math.round(profile.rating || 0));

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      {/* Дээд хэсэг */}
      <div className="dash-top">
        <div className="container dash-top-inner">
          <div className="logo" style={{ color: "var(--cream)" }}>
            <span className="logo-mark"><span>M</span></span> MN Travel <span style={{ fontSize: 14, opacity: 0.8, fontWeight: 500, marginLeft: 6 }}>· {t("guide.badge")}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LanguageSwitcher />
            <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav("/login"); }}>{t("nav.logout")}</button>
          </div>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container" style={{ maxWidth: tab === "listings" ? 1100 : 760 }}>
          {/* Таб шилжүүлэгч */}
          <div className="filters" style={{ marginBottom: 28 }}>
            <button className={`chip ${tab === "profile" ? "active" : ""}`} onClick={() => setTab("profile")}>{t("guide.badge")}</button>
            <button className={`chip ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>{t("listing.my")}</button>
          </div>

          {msg && <div className={msg.type === "ok" ? "info-box" : "error-box"}>{msg.text}</div>}

          {/* === ЗАР ХЭСЭГ === */}
          {tab === "listings" && <ListingManager />}

          {/* === ПРОФАЙЛ ХЭСЭГ === */}
          {tab === "profile" && (!editing ? (
            <>
              {/* Профайл харах */}
              <div className="card" style={{ overflow: "visible" }}>
                <div style={{ padding: 32, display: "flex", gap: 28, alignItems: "flex-start", flexWrap: "wrap" }}>
                  <img
                    src={profile.avatar_url || "https://i.pravatar.cc/300?img=1"}
                    alt={profile.name}
                    style={{ width: 130, height: 130, borderRadius: "50%", objectFit: "cover", border: "4px solid var(--deep)", flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div className="eyebrow">{t("guide.badge")}</div>
                    <h1 style={{ fontFamily: "var(--display)", fontSize: 32, marginBottom: 6 }}>{profile.name}</h1>
                    <div style={{ color: "var(--gold)", fontSize: 20, marginBottom: 10 }}>
                      {stars} <span style={{ color: "var(--muted)", fontSize: 15 }}>({Number(profile.rating).toFixed(1)})</span>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>{t("guide.edit")}</button>
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--line)", padding: 32 }}>
                  <InfoRow label={t("guide.languages")} value={profile.languages || "—"} />
                  <InfoRow label={t("guide.experience")} value={profile.experience_years ? `${profile.experience_years} жил` : "—"} />
                  <InfoRow label={t("guide.country")} value={profile.country || "—"} />
                  <InfoRow label={t("guide.phone")} value={profile.phone || "—"} />
                  <InfoRow label={t("guide.email")} value={profile.email} />
                  <div style={{ marginTop: 20 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>{t("guide.bio")}</div>
                    <p style={{ fontSize: 16, lineHeight: 1.6, color: "var(--ink)" }}>{profile.bio || "Танилцуулга оруулаагүй байна."}</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Профайл засах форм */}
              <div className="card" style={{ padding: 32 }}>
                <h2 style={{ fontFamily: "var(--display)", marginBottom: 20 }}>{t("guide.edit")}</h2>
                <form onSubmit={save}>
                  <div className="field">
                    <label>Нэр</label>
                    <input value={form.name || ""} onChange={(e) => set("name", e.target.value)} required />
                  </div>
                  <div className="field">
                    <label>Аватар зургийн хаяг (URL)</label>
                    <input value={form.avatar_url || ""} onChange={(e) => set("avatar_url", e.target.value)} placeholder="https://..." />
                    {form.avatar_url && (
                      <img src={form.avatar_url} alt="preview" style={{ width: 70, height: 70, borderRadius: "50%", objectFit: "cover", marginTop: 10, border: "2px solid var(--line)" }} />
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div className="field" style={{ flex: 1 }}>
                      <label>Ярьдаг хэл</label>
                      <input value={form.languages || ""} onChange={(e) => set("languages", e.target.value)} placeholder="Англи, Орос, Хятад" />
                    </div>
                    <div className="field" style={{ flex: 1 }}>
                      <label>Туршлага (жил)</label>
                      <input type="number" min="0" value={form.experience_years || ""} onChange={(e) => set("experience_years", e.target.value)} />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div className="field" style={{ flex: 1 }}>
                      <label>Улс</label>
                      <input value={form.country || ""} onChange={(e) => set("country", e.target.value)} />
                    </div>
                    <div className="field" style={{ flex: 1 }}>
                      <label>Утас</label>
                      <input value={form.phone || ""} onChange={(e) => set("phone", e.target.value)} placeholder="+976 ..." />
                    </div>
                  </div>
                  <div className="field">
                    <label>Танилцуулга (CV)</label>
                    <textarea
                      value={form.bio || ""}
                      onChange={(e) => set("bio", e.target.value)}
                      rows={5}
                      style={{ width: "100%", padding: "12px 14px", borderRadius: "var(--r-sm)", border: "1.5px solid var(--line)", fontSize: 15, fontFamily: "inherit", resize: "vertical", background: "var(--cream)" }}
                      placeholder="Өөрийгөө танилцуулна уу..."
                    />
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }}>{t("guide.save")}</button>
                    <button type="button" className="btn btn-outline" onClick={() => { setEditing(false); setForm(profile); }}>{t("guide.cancel")}</button>
                  </div>
                </form>
              </div>
            </>
          ))}
        </div>
      </section>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--cream-2)" }}>
      <span style={{ color: "var(--muted)", fontWeight: 600 }}>{label}</span>
      <span style={{ fontWeight: 600, textAlign: "right" }}>{value}</span>
    </div>
  );
}
