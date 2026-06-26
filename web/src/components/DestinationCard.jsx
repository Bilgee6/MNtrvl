import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";

const CAT_KEY = {
  nature: "dest.nature",
  culture: "dest.culture",
  history: "dest.history",
  adventure: "dest.adventure",
};

// Хэлээр газрын талбар сонгох туслах
export function pickLang(d, field, lang) {
  if (lang === "en") return d[`${field}_en`] || d[field];
  if (lang === "ko") return d[`${field}_ko`] || d[field];
  return d[field];
}

export default function DestinationCard({ d, index = 0 }) {
  const { t, lang } = useLang();
  return (
    <Link
      to={`/destinations/${d.id}`}
      className="card reveal"
      style={{ animationDelay: `${0.05 + index * 0.08}s` }}
    >
      <div className="card-img">
        <img src={d.image_url} alt={pickLang(d, "name", lang)} loading="lazy" />
        <span className="card-badge">{t(CAT_KEY[d.category] || d.category)}</span>
        <span className="card-rating">★ {Number(d.rating).toFixed(1)}</span>
      </div>
      <div className="card-body">
        <span className="card-region">{d.region}</span>
        <h3 className="card-title">{pickLang(d, "name", lang)}</h3>
        <p className="card-desc">{pickLang(d, "short_desc", lang)}</p>
        <div className="card-foot">
          <span className="card-price">
            {Number(d.avg_price).toLocaleString()}₮ <small>{t("dest.per_person")}</small>
          </span>
          <span className="muted" style={{ fontSize: 13 }}>{d.best_season}</span>
        </div>
      </div>
    </Link>
  );
}
