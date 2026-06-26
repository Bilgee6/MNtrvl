import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext";
import { api } from "../api";
import { useAuth } from "../components/AuthContext";

const STATUS = {
  pending: { label: "Хүлээгдэж буй", color: "var(--gold)" },
  confirmed: { label: "Баталгаажсан", color: "var(--deep)" },
  cancelled: { label: "Цуцлагдсан", color: "var(--amber)" },
};

export default function Bookings() {
  const { t } = useLang();
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.myBookings()
      .then(setList)
      .catch(() => setList([]))
      .finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    try {
      await api.cancelBooking(id);
      load();
    } catch (e) { alert(e.message); }
  }

  if (!user) return <div className="empty">Эхлээд <Link to="/login">нэвтэрнэ</Link> үү.</div>;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">{t("book.eyebrow")}</div>
          <h2>Миний брониуд</h2>
        </div>

        {loading ? (
          <div className="spinner" />
        ) : list.length === 0 ? (
          <div className="empty">
            {t("book.empty")} <Link to="/destinations" style={{ color: "var(--amber)", fontWeight: 700 }}>Аялал захиалах →</Link>
          </div>
        ) : (
          <div className="grid">
            {list.map((b) => {
              const st = STATUS[b.status] || STATUS.pending;
              return (
                <div className="card" key={b.id}>
                  <div className="card-img" style={{ height: 160 }}>
                    <img src={b.image_url} alt={b.destination_name} />
                    <span className="card-badge" style={{ background: st.color, color: "white" }}>{st.label}</span>
                  </div>
                  <div className="card-body">
                    <span className="card-region">{b.destination_name}</span>
                    <h3 className="card-title" style={{ fontSize: 18 }}>{b.tour_title}</h3>
                    <p className="card-desc">
                      {b.people} хүн · {b.days} хоног
                      {b.start_date ? ` · ${new Date(b.start_date).toLocaleDateString("mn-MN")}` : ""}
                    </p>
                    <div className="card-foot">
                      <span className="card-price">{Number(b.total_price).toLocaleString()}₮</span>
                      {b.status !== "cancelled" && (
                        <button className="btn btn-outline btn-sm" onClick={() => cancel(b.id)}>{t("book.cancel")}</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
