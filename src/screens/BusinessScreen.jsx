import { JarIcon } from "../components/Icons";
import { formatDate } from "../utils/date";

function Tabs({ active, onChange, items }) {
  return (
    <div className="tabs">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className={`tab ${active === item.value ? "is-active" : ""}`}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default function BusinessScreen({
  tab,
  onChangeTab,
  totalHoney,
  customers,
  achievements,
}) {
  return (
    <div className="screen-stack">
      <Tabs
        active={tab}
        onChange={onChangeTab}
        items={[
          { value: "overview", label: "Uebersicht" },
          { value: "customers", label: "Kunden" },
          { value: "labels", label: "Etiketten" },
          { value: "achievements", label: "Erfolge" },
        ]}
      />

      {tab === "overview" ? (
        <>
          <section className="hero-card hero-card--compact">
            <div>
              <p className="eyebrow">Honig-Business</p>
              <h2>{totalHoney.toFixed(0)} kg Gesamtmenge im Blick</h2>
              <p>Ernte, Lager und Umsatz sind fuer unterwegs auf wenige Kennzahlen verdichtet.</p>
            </div>
          </section>
          <section className="stats-grid stats-grid--three">
            <article className="stat-card">
              <p>Gesamt</p>
              <strong>{totalHoney.toFixed(0)} kg</strong>
            </article>
            <article className="stat-card">
              <p>Glaeser</p>
              <strong>102</strong>
            </article>
            <article className="stat-card">
              <p>Umsatz</p>
              <strong>726 EUR</strong>
            </article>
          </section>
          <section className="panel">
            <div className="panel__title">
              <JarIcon size={16} />
              Regionalvergleich
            </div>
            <div className="compare-list">
              {[
                { label: "Dein Ertrag", value: totalHoney, max: 150, className: "amber" },
                { label: "Schnitt Hamburg", value: 95, max: 150, className: "muted" },
                { label: "Top 10 Prozent", value: 140, max: 150, className: "green" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="compare-list__row">
                    <span>{item.label}</span>
                    <strong>{item.value.toFixed(0)} kg</strong>
                  </div>
                  <div className="progress-bar">
                    <span className={`progress-bar__fill progress-bar__fill--${item.className}`} style={{ width: `${(item.value / item.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : null}

      {tab === "customers" ? (
        <div className="card-list">
          {customers.map((customer) => (
            <article key={customer.id} className="member-card">
              <div className="member-card__avatar">{customer.name[0]}</div>
              <div className="member-card__body">
                <strong>{customer.name}</strong>
                <p>
                  {customer.jars} Glaeser · {customer.price} EUR
                </p>
                <small>zuletzt {formatDate(customer.lastOrder)}</small>
              </div>
              <span className="status-pill">{customer.type}</span>
            </article>
          ))}
        </div>
      ) : null}

      {tab === "labels" ? (
        <section className="panel">
          <div className="label-card">
            <small>DEUTSCHER HONIG</small>
            <h3>Stadtgold</h3>
            <p>Fruehtracht 2026 · Hamburg-Altona</p>
            <hr />
            <span>Imkerei David · Los F2026-001</span>
            <span>500 g · MHD 03/2028</span>
          </div>
          <div className="inline-actions">
            <button type="button" className="primary-button">
              Drucken
            </button>
            <button type="button" className="secondary-button">
              Anpassen
            </button>
          </div>
        </section>
      ) : null}

      {tab === "achievements" ? (
        <div className="card-list">
          {achievements.map((achievement) => (
            <article key={achievement.id} className="achievement-card">
              <div className="achievement-card__icon">{achievement.icon}</div>
              <div className="achievement-card__content">
                <strong>{achievement.title}</strong>
                <p>{achievement.description}</p>
                {!achievement.done ? (
                  <>
                    <div className="progress-bar">
                      <span
                        className="progress-bar__fill progress-bar__fill--amber"
                        style={{ width: `${Math.min((achievement.progress / achievement.total) * 100, 100)}%` }}
                      />
                    </div>
                    <small>
                      {achievement.progress}/{achievement.total}
                    </small>
                  </>
                ) : (
                  <small>Abgeschlossen</small>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
