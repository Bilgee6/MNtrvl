import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";

export default function Tours() {
  const { t } = useLang();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.tours()
      .then(setTours)
      .catch(() => setTours([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">{t("tours.eyebrow")}</div>
          <h2>{t("tours.title")}</h2>
          <p>Унаа, хоол, байр, гид багтсан бүрэн багцууд.</p>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : tours.length === 0 ? (
          <div className="empty">{t("tours.empty")}</div>
        ) : (
          <div className="grid">
            {tours.map((t) => (
              <Link to={`/destinations/${t.destination_id}`} key={t.id} className="card">
                <div className="card-img">
                  <img src={t.dest_image} alt={t.title} loading="lazy" />
                  <span className="card-badge">{t.days} хоног</span>
                </div>
                <div className="card-body">
                  <span className="card-region">{t.region} · {t.destination_name}</span>
                  <h3 className="card-title">{t.title}</h3>
                  <p className="card-desc">{t.includes}</p>
                  <div className="card-foot">
                    <span className="card-price">{Number(t.price).toLocaleString()}₮</span>
                    <span className="btn btn-outline btn-sm">{t("tours.detail")}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
