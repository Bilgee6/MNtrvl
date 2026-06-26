import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";
import { useAuth } from "../components/AuthContext";
import LanguageSwitcher from "../components/LanguageSwitcher";
import AdminListings from "../components/AdminListings";

export default function AdminDashboard() {
  const { t } = useLang();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.adminStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (!user || user.role !== "admin")
    return <div className="empty">Энэ хэсэг зөвхөн админд зориулагдсан. <Link to="/">Нүүр</Link></div>;

  // Толгой (гарах товчтой) — алдаа гарсан ч харагдана
  const Header = () => (
    <div className="dash-top">
      <div className="container dash-top-inner">
        <div className="logo" style={{ color: "var(--cream)" }}>
          <span className="logo-mark"><span>M</span></span> MN Travel
          <span style={{ fontSize: 14, opacity: 0.8, fontWeight: 500, marginLeft: 6 }}>· {t("admin.eyebrow")}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <LanguageSwitcher />
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav("/login"); }}>
            {t("nav.logout")}
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) return <div style={{ minHeight: "100vh", background: "var(--cream)" }}><Header /><div className="spinner" /></div>;
  if (!stats) return <div style={{ minHeight: "100vh", background: "var(--cream)" }}><Header /><div className="empty">Статистик ачаалахад алдаа гарлаа. Backend холболтоо шалгана уу.</div></div>;

  // Эрх тус бүрийн тоог хялбар авах
  const roleCount = (role) => {
    const r = (stats.byRole || []).find((x) => x.role === role);
    return r ? Number(r.count) : 0;
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <Header />

      <section className="section" style={{ paddingTop: 48 }}>
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">{t("admin.eyebrow")}</div>
          <h2>{t("admin.title")}</h2>
          <p>{t("admin.sub")}</p>
        </div>

        {/* Таб шилжүүлэгч */}
        <div className="filters" style={{ marginBottom: 32 }}>
          <button className={`chip ${tab === "stats" ? "active" : ""}`} onClick={() => setTab("stats")}>{t("admin.title")}</button>
          <button className={`chip ${tab === "listings" ? "active" : ""}`} onClick={() => setTab("listings")}>{t("admin.listings")}</button>
        </div>

        {tab === "listings" && <AdminListings />}

        {tab === "stats" && (
        <>
        {/* Үндсэн 4 үзүүлэлт */}
        <div className="features">
          <div className="feature">
            <div className="feature-num">01</div>
            <h3 style={{ fontSize: 34 }}>{stats.users}</h3>
            <p>{t("admin.users")}</p>
          </div>
          <div className="feature">
            <div className="feature-num">02</div>
            <h3 style={{ fontSize: 34 }}>{stats.destinations}</h3>
            <p>{t("admin.destinations")}</p>
          </div>
          <div className="feature">
            <div className="feature-num">03</div>
            <h3 style={{ fontSize: 34 }}>{stats.tours}</h3>
            <p>{t("admin.tours")}</p>
          </div>
          <div className="feature">
            <div className="feature-num">04</div>
            <h3 style={{ fontSize: 34 }}>{stats.bookings}</h3>
            <p>{t("admin.bookings")}</p>
          </div>
        </div>

        {/* Орлого — том зурвас */}
        <div className="cta-band" style={{ marginTop: 28, padding: "44px 48px" }}>
          <div className="eyebrow" style={{ color: "var(--gold-soft)", paddingLeft: 0 }}>{t("admin.revenue")}</div>
          <h2 style={{ fontSize: 48, marginBottom: 0 }}>{Number(stats.revenue).toLocaleString()}₮</h2>
        </div>

        {/* Эрхээр задаргаа */}
        <div className="section-head" style={{ marginTop: 48, marginBottom: 20 }}>
          <h2 style={{ fontSize: 24 }}>{t("admin.composition")}</h2>
        </div>
        <div className="features">
          <div className="feature" style={{ borderTopColor: "var(--azure)" }}>
            <div className="feature-num">01</div>
            <h3 style={{ fontSize: 30 }}>{roleCount("traveler")}</h3>
            <p>{t("admin.travelers")}</p>
          </div>
          <div className="feature" style={{ borderTopColor: "var(--deep)" }}>
            <div className="feature-num">02</div>
            <h3 style={{ fontSize: 30 }}>{roleCount("guide")}</h3>
            <p>{t("admin.guides")}</p>
          </div>
          <div className="feature" style={{ borderTopColor: "var(--amber)" }}>
            <div className="feature-num">03</div>
            <h3 style={{ fontSize: 30 }}>{roleCount("admin")}</h3>
            <p>{t("admin.admins")}</p>
          </div>
        </div>
        </>
        )}
      </div>
      </section>
    </div>
  );
}
