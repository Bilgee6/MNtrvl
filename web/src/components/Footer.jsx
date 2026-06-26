import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ maxWidth: 300 }}>
          <div className="logo" style={{ color: "var(--cream)", marginBottom: 14 }}>
            <span className="logo-mark"><span>M</span></span> MN Travel
          </div>
          <p style={{ fontSize: 14.5, opacity: 0.76, lineHeight: 1.6 }}>{t("footer.tagline")}</p>
        </div>
        <div>
          <h4>{t("footer.destinations")}</h4>
          <Link to="/destinations">{t("nav.destinations")}</Link>
          <Link to="/tours">{t("nav.tours")}</Link>
        </div>
        <div>
          <h4>{t("footer.platform")}</h4>
          <Link to="/register">{t("nav.register")}</Link>
          <Link to="/login">{t("nav.login")}</Link>
        </div>
        <div>
          <h4>{t("footer.contact")}</h4>
          <a href="mailto:hello@mntravel.mn">hello@mntravel.mn</a>
          <a href="tel:+97670000000">+976 7000 0000</a>
          <span style={{ display: "block", padding: "5px 0", fontSize: 14.5, opacity: 0.78 }}>Ulaanbaatar, Mongolia</span>
        </div>
      </div>
      <div className="footer-bottom container">
        © 2026 MN Travel · {t("footer.rights")}
      </div>
    </footer>
  );
}
