import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useLang } from "../i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useLang();
  const nav = useNavigate();

  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link to="/" className="logo">
          <span className="logo-mark"><span>M</span></span>
          MN Travel
        </Link>

        <div className="nav-links">
          <Link to="/">{t("nav.home")}</Link>
          <Link to="/destinations">{t("nav.destinations")}</Link>
          <Link to="/listings">{t("listing.nav")}</Link>
          <Link to="/tours">{t("nav.tours")}</Link>
          {user && <Link to="/bookings">{t("nav.bookings")}</Link>}
        </div>

        <div className="nav-actions">
          <LanguageSwitcher />
          {user ? (
            <>
              <span className="nav-user">{user.name}</span>
              <button className="btn btn-outline btn-sm" onClick={() => { logout(); nav("/login"); }}>
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">{t("nav.login")}</Link>
              <Link to="/register" className="btn btn-primary btn-sm">{t("nav.register")}</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
