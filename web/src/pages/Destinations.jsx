import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DestinationCard from "../components/DestinationCard";
import { IconSearch } from "../components/icons";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";

export default function Destinations() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const [dests, setDests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("q") || "");
  const cat = params.get("category") || "";

  const CATS = [
    { key: "", label: t("dest.all") },
    { key: "nature", label: t("dest.nature") },
    { key: "adventure", label: t("dest.adventure") },
    { key: "history", label: t("dest.history") },
    { key: "culture", label: t("dest.culture") },
  ];

  useEffect(() => {
    setLoading(true);
    const q = {};
    if (params.get("q")) q.q = params.get("q");
    if (params.get("category")) q.category = params.get("category");
    api.destinations(q).then(setDests).catch(() => setDests([])).finally(() => setLoading(false));
  }, [params]);

  function setCat(c) {
    const p = new URLSearchParams(params);
    if (c) p.set("category", c); else p.delete("category");
    setParams(p);
  }
  function submitSearch(e) {
    e.preventDefault();
    const p = new URLSearchParams(params);
    if (search) p.set("q", search); else p.delete("q");
    setParams(p);
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{t("dest.eyebrow")}</span>
          <h2>{t("dest.title")}</h2>
          <p>{t("dest.sub")}</p>
        </div>

        <form className="hero-search" style={{ boxShadow: "var(--sh-sm)", marginBottom: 26, maxWidth: 500 }} onSubmit={submitSearch}>
          <input type="text" placeholder={t("dest.search_placeholder")} value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary"><IconSearch /> {t("hero.search_btn")}</button>
        </form>

        <div className="filters">
          {CATS.map((c) => (
            <button key={c.key} className={`chip ${cat === c.key ? "active" : ""}`} onClick={() => setCat(c.key)}>
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : dests.length === 0 ? (
          <div className="empty">{t("dest.empty")}</div>
        ) : (
          <div className="grid">
            {dests.map((d, i) => <DestinationCard key={d.id} d={d} index={i} />)}
          </div>
        )}
      </div>
    </section>
  );
}
