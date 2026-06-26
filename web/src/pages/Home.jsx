import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import DestinationCard from "../components/DestinationCard";
import { IconClock, IconCompass, IconShield, IconMap, IconArrow } from "../components/icons";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";

export default function Home() {
  const { t } = useLang();
  const [dests, setDests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.destinations()
      .then(setDests)
      .catch(() => setDests([]))
      .finally(() => setLoading(false));
  }, []);

  const features = [
    { icon: <IconClock />, num: "01", title: t("home.feature1_title"), desc: t("home.feature1_desc") },
    { icon: <IconCompass />, num: "02", title: t("home.feature2_title"), desc: t("home.feature2_desc") },
    { icon: <IconMap />, num: "03", title: t("home.feature3_title"), desc: t("home.feature3_desc") },
    { icon: <IconShield />, num: "04", title: t("home.feature4_title"), desc: t("home.feature4_desc") },
  ];

  return (
    <>
      <Hero />

      <section className="section" id="destinations">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{t("home.featured_eyebrow")}</span>
            <h2>{t("home.featured_title")}</h2>
            <p>{t("home.featured_sub")}</p>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : dests.length === 0 ? (
            <div className="empty">{t("dest.empty")}</div>
          ) : (
            <div className="grid">
              {dests.slice(0, 6).map((d, i) => <DestinationCard key={d.id} d={d} index={i} />)}
            </div>
          )}

          <div className="center" style={{ marginTop: 44 }}>
            <Link to="/destinations" className="btn btn-outline">{t("home.view_all")} <IconArrow /></Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--cream-2)" }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{t("home.why_eyebrow")}</span>
            <h2>{t("home.why_title")}</h2>
          </div>
          <div className="features">
            {features.map((f, i) => (
              <div className="feature reveal" key={i} style={{ animationDelay: `${0.1 + i * 0.1}s` }}>
                <div style={{ color: "var(--azure)", marginBottom: 4 }}>{f.icon}</div>
                <div className="feature-num">{f.num}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <h2>{t("home.cta_title")}</h2>
            <p>{t("home.cta_sub")}</p>
            <Link to="/register" className="btn btn-primary">{t("home.cta_btn")} <IconArrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
