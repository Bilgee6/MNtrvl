import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";
import { useAuth } from "../components/AuthContext";

export default function DestinationDetail() {
  const { t } = useLang();
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [dest, setDest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTour, setSelectedTour] = useState(null);
  const [people, setPeople] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [msg, setMsg] = useState(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api.destination(id)
      .then((d) => {
        setDest(d);
        if (d.tours?.length) setSelectedTour(d.tours[0]);
      })
      .catch(() => setDest(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleBook() {
    if (!user) { nav("/login"); return; }
    if (!selectedTour) return;
    setBooking(true);
    setMsg(null);
    try {
      await api.book({
        tour_id: selectedTour.id,
        people: Number(people),
        start_date: startDate || null,
      });
      setMsg({ type: "ok", text: "Бронь амжилттай! 'Миний брониуд' хэсгээс үзнэ үү." });
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    } finally {
      setBooking(false);
    }
  }

  if (loading) return <div className="spinner" />;
  if (!dest) return <div className="empty">Газар олдсонгүй. <Link to="/destinations">Буцах</Link></div>;

  const total = selectedTour ? selectedTour.price * people : 0;

  return (
    <>
      <div className="detail-hero">
        <img src={dest.image_url} alt={dest.name} />
        <div className="detail-hero-text container">
          <span className="card-region" style={{ color: "var(--gold-soft)" }}>{dest.region}</span>
          <h1 style={{ fontFamily: "var(--display)", fontSize: 40, marginTop: 6 }}>{dest.name}</h1>
          <p style={{ opacity: 0.9, marginTop: 4 }}>★ {Number(dest.rating).toFixed(1)} · {dest.best_season}</p>
        </div>
      </div>

      <div className="container">
        <div className="detail-grid">
          <div>
            <h2 style={{ fontFamily: "var(--display)", marginBottom: 14 }}>{t("detail.about")}</h2>
            <p className="muted" style={{ fontSize: 16.5, marginBottom: 30 }}>{dest.description}</p>

            <h2 style={{ fontFamily: "var(--display)", marginBottom: 16 }}>{t("detail.tours")}</h2>
            {dest.tours?.length ? dest.tours.map((t) => (
              <div
                key={t.id}
                className="tour-item"
                style={{ borderColor: selectedTour?.id === t.id ? "var(--deep)" : "var(--line)", cursor: "pointer" }}
                onClick={() => setSelectedTour(t)}
              >
                <div>
                  <strong style={{ fontSize: 16 }}>{t.title}</strong>
                  <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>{t.days} хоног · {t.includes}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 17 }}>{Number(t.price).toLocaleString()}₮</div>
                  <input
                    type="radio"
                    checked={selectedTour?.id === t.id}
                    onChange={() => setSelectedTour(t)}
                    style={{ marginTop: 6 }}
                  />
                </div>
              </div>
            )) : <p className="muted">Багц олдсонгүй.</p>}
          </div>

          <div>
            <div className="booking-box">
              <h3 style={{ fontFamily: "var(--display)", marginBottom: 16 }}>{t("detail.book")}</h3>

              {msg && (
                <div className={msg.type === "ok" ? "info-box" : "error-box"}>{msg.text}</div>
              )}

              <div className="field">
                <label>Сонгосон багц</label>
                <input value={selectedTour?.title || "—"} disabled />
              </div>
              <div className="field">
                <label>{t("detail.people")}</label>
                <input type="number" min="1" max="20" value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value)))} />
              </div>
              <div className="field">
                <label>{t("detail.start_date")}</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", borderTop: "1px solid var(--line)", marginTop: 8 }}>
                <span className="muted">{t("detail.total")}</span>
                <strong style={{ fontSize: 20 }}>{total.toLocaleString()}₮</strong>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={handleBook}
                disabled={booking || !selectedTour}
              >
                {booking ? "Захиалж байна…" : user ? "Бронь баталгаажуулах" : "Нэвтрээд захиалах"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
