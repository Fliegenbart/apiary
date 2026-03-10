import { BookIcon, CheckIcon, MapIcon, UsersIcon } from "../components/Icons";
import { MONTHS_DE } from "../utils/date";

export default function LearnScreen({
  currentMonth,
  learnMonth,
  onChangeMonth,
  yearTasks,
  tip,
  urbanChecks,
  onToggleCheck,
  mentors,
}) {
  const completion = (urbanChecks.filter((item) => item.done).length / urbanChecks.length) * 100;

  return (
    <div className="screen-stack">
      <section className="hero-card hero-card--compact">
        <div>
          <p className="eyebrow">Bienenjahr</p>
          <h2>Monat fuer Monat mit klaren Aufgaben</h2>
          <p>Die Lernansicht ist fuer unterwegs gedacht: kurz, visuell und direkt abhakbar.</p>
        </div>
      </section>

      <section className="screen-group">
        <div className="section-heading">
          <BookIcon size={16} />
          Jahresrad
        </div>
        <div className="month-strip">
          {yearTasks.map((entry, index) => (
            <button
              key={entry.monthIndex}
              type="button"
              className={`month-chip ${learnMonth === index ? "is-active" : ""}`}
              onClick={() => onChangeMonth(index)}
            >
              <span>{MONTHS_DE[index].slice(0, 3)}</span>
              <strong>{entry.icon}</strong>
            </button>
          ))}
        </div>
        <article className="panel">
          <div className="panel__title">
            {MONTHS_DE[learnMonth]}
          </div>
          <div className="task-list">
            {yearTasks[learnMonth].tasks.map((task) => (
              <div key={task} className="task-list__item">
                <span className={`task-check ${learnMonth < currentMonth ? "is-done" : ""}`}>
                  {learnMonth < currentMonth ? <CheckIcon size={12} /> : null}
                </span>
                <p>{task}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      {tip ? (
        <section className="panel panel--accent">
          <div className="panel__title">
            <span className="section-icon">
              <MapIcon size={16} />
            </span>
            {tip.title}
          </div>
          <p>{tip.text}</p>
        </section>
      ) : null}

      <section className="screen-group">
        <div className="section-heading">
          <UsersIcon size={16} />
          Imkerpatinnen und Imkerpaten
        </div>
        <div className="card-list">
          {mentors.map((mentor) => (
            <article key={mentor.name} className="member-card">
              <div className="member-card__avatar">{mentor.name[0]}</div>
              <div className="member-card__body">
                <strong>{mentor.name}</strong>
                <p>
                  {mentor.experience} · {mentor.distance}
                </p>
                <small>{mentor.specialty}</small>
              </div>
              <button type="button" className="secondary-button">
                Anfragen
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__row">
          <div className="panel__title">
            <span className="section-icon">
              <MapIcon size={16} />
            </span>
            Stadt-Checkliste
          </div>
          <small>{urbanChecks.filter((item) => item.done).length}/{urbanChecks.length}</small>
        </div>
        <div className="progress-bar">
          <span style={{ width: `${completion}%` }} />
        </div>
        <div className="task-list">
          {urbanChecks.map((item) => (
            <button key={item.id} type="button" className="check-row" onClick={() => onToggleCheck(item.id)}>
              <span className={`task-check ${item.done ? "is-done" : ""}`}>
                {item.done ? <CheckIcon size={12} /> : null}
              </span>
              <div>
                <strong>{item.text}</strong>
                <p>{item.info}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
