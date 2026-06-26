import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useLang } from "../i18n/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLang();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await login(email, password);
      nav("/");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-visual">
        <div className="auth-lang"><LanguageSwitcher /></div>
        <div className="auth-visual-top">
          <div className="auth-logo">
            <span className="logo-mark"><span>M</span></span> MN Travel
          </div>
        </div>
        <div className="auth-visual-bottom auth-tagline">
          <h2>{t("auth.tagline1_h")}</h2>
          <p>{t("auth.tagline1_p")}</p>
          <div className="auth-stars">
            <div>
              <div className="auth-stat-num">11+</div>
              <div className="auth-stat-label">{t("auth.stat_places")}</div>
            </div>
            <div>
              <div className="auth-stat-num">4.9</div>
              <div className="auth-stat-label">{t("auth.stat_rating")}</div>
            </div>
            <div>
              <div className="auth-stat-num">24/7</div>
              <div className="auth-stat-label">{t("auth.stat_ai")}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-eyebrow">{t("auth.welcome")}</div>
          <h1>{t("auth.login_title")}</h1>
          <p className="sub">{t("auth.login_sub")}</p>

          {err && <div className="error-box">{err}</div>}

          <form onSubmit={submit}>
            <div className="field">
              <label>{t("auth.email")}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>{t("auth.password")}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? t("auth.logging_in") : t("auth.login_btn")}
            </button>
          </form>

          <p className="auth-switch">
            {t("auth.no_account")} <Link to="/register"><button type="button">{t("auth.register_link")}</button></Link>
          </p>
        </div>
      </div>
    </div>
  );
}
