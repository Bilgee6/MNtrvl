import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IconSearch, IconArrow } from "./icons";
import { useLang } from "../i18n/LanguageContext";

const SLIDES = [
  "/places/khuvsgul.jpg",
  "/places/uvs.jpg",
  "/places/khuisiin8.jpg",
  "/places/saikhanikhutul.jpg",
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { t } = useLang();

  useEffect(() => {
    const tm = setInterval(() => setActive((a) => (a + 1) % SLIDES.length), 6000);
    return () => clearInterval(tm);
  }, []);

  function search(e) {
    e.preventDefault();
    nav(`/destinations${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  }

  return (
    <section className="hero">
      {SLIDES.map((src, i) => (
        <div
          key={i}
          className={`hero-slide ${i === active ? "active" : ""}`}
          style={{ backgroundImage: `url(${src})` }}
          aria-hidden={i !== active}
        />
      ))}

      <div className="container hero-content">
        <span className="hero-eyebrow reveal reveal-1">
          <span className="dot" /> {t("hero.eyebrow")}
        </span>
        <h1 className="reveal reveal-2">
          {t("hero.title1")} <em>{t("hero.title_em")}</em><br />
          {t("hero.title2")}
        </h1>
        <p className="reveal reveal-3">{t("hero.subtitle")}</p>
        <div className="hero-actions reveal reveal-4">
          <a href="#destinations" className="btn btn-primary">{t("hero.cta_explore")} <IconArrow /></a>
          <a href="/tours" className="btn btn-ghost">{t("hero.cta_tours")}</a>
        </div>

        <form className="hero-search reveal reveal-5" onSubmit={search}>
          <input
            type="text"
            placeholder={t("hero.search_placeholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="btn btn-primary"><IconSearch /> {t("hero.search_btn")}</button>
        </form>
      </div>

      <div className="hero-dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`hero-dot ${i === active ? "active" : ""}`}
            onClick={() => setActive(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
