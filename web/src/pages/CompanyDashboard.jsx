import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useLang } from "../i18n/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";
import ListingManager from "../components/ListingManager";

export default function CompanyDashboard() {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const nav = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <div className="dash-top">
        <div className="container dash-top-inner">
          <div className="logo" style={{ color: "var(--cream)" }}>
            <span className="logo-mark"><span>M</span></span> MN Travel
            <span style={{ fontSize: 14, opacity: 0.8, fontWeight: 500, marginLeft: 6 }}>· {t("company.eyebrow")}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LanguageSwitcher />
            <button className="btn btn-ghost btn-sm" onClick={() => { logout(); nav("/login"); }}>{t("nav.logout")}</button>
          </div>
        </div>
      </div>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{t("company.eyebrow")}</span>
            <h2>{t("company.welcome")}, {user.name}</h2>
            <p>{t("company.sub")}</p>
          </div>
          <ListingManager />
        </div>
      </section>
    </div>
  );
}
