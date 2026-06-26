import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useLang } from "../i18n/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function Register() {
  const { register } = useAuth();
  const { t } = useLang();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", country: "", role: "traveler" });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      await register(form);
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
          <h2>{t("auth.tagline2_h")}</h2>
          <p>{t("auth.tagline2_p")}</p>
          <div className="auth-stars">
            <div>
              <div className="auth-stat-num">7</div>
              <div className="auth-stat-label">{t("auth.stat_places")}</div>
            </div>
            <div>
              <div className="auth-stat-num">100%</div>
              <div className="auth-stat-label">{t("home.feature3_title")}</div>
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
          <div className="auth-eyebrow">{t("auth.new_traveler")}</div>
          <h1>{t("auth.register_title")}</h1>
          <p className="sub">{t("auth.register_sub")}</p>

          {err && <div className="error-box">{err}</div>}

          <form onSubmit={submit}>
            <div className="field">
              <label>{t("auth.name")}</label>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
            <div className="field">
              <label>{t("auth.email")}</label>
              <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required placeholder="you@example.com" />
            </div>
            <div className="row-2">
              <div className="field">
                <label>{t("auth.password")}</label>
                <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={6} placeholder="••••••••" />
              </div>
              <div className="field">
                <label>{t("auth.country")}</label>
                <input value={form.country} onChange={(e) => set("country", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>{t("auth.acct_type")}</label>
              <select value={form.role} onChange={(e) => set("role", e.target.value)}>
                <option value="traveler">{t("auth.role_traveler")}</option>
                <option value="guide">{t("auth.role_guide")}</option>
                <option value="company">{t("company.eyebrow")}</option>
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? t("auth.registering") : t("auth.register_btn")}
            </button>
          </form>

          <p className="auth-switch">
            {t("auth.have_account")} <Link to="/login"><button type="button">{t("auth.login_link")}</button></Link>
          </p>
        </div>
      </div>
    </div>
  );
}
