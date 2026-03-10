import { CheckIcon, HeartIcon } from "../components/Icons";
import { formatDate } from "../utils/date";

export default function PlannerScreen({ hives }) {
  const allTreatments = hives
    .flatMap((hive) =>
      hive.treatments.map((treatment) => ({
        ...treatment,
        hiveId: hive.id,
        hiveName: hive.name,
        hiveNumber: hive.number,
        hiveColor: hive.color,
      })),
    )
    .sort((left, right) => new Date(left.date) - new Date(right.date));

  const planned = allTreatments.filter((item) => item.status === "planned");
  const done = allTreatments.filter((item) => item.status === "done");

  return (
    <div className="screen-stack">
      <section className="hero-card hero-card--compact">
        <div>
          <p className="eyebrow">Behandlungsplan</p>
          <h2>{planned.length} offene Schritte in der Saison</h2>
          <p>Ein Blick reicht fuer die naechsten Eingriffe pro Volk.</p>
        </div>
      </section>

      <section className="screen-group">
        <div className="section-heading">
          <HeartIcon size={16} />
          Geplant
        </div>
        <div className="card-list">
          {planned.map((item) => (
            <article key={item.id} className="task-card">
              <div className="task-card__icon task-card__icon--planned">
                {item.hiveNumber}
              </div>
              <div className="task-card__content">
                <strong>
                  {item.hiveName} · {item.type}
                </strong>
                <p>
                  {item.method} · {formatDate(item.date)}
                </p>
                <small>{item.dose}</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="screen-group">
        <div className="section-heading">
          <CheckIcon size={16} />
          Abgeschlossen
        </div>
        <div className="card-list">
          {done.map((item) => (
            <article key={item.id} className="task-card">
              <div className="task-card__icon task-card__icon--done">
                <CheckIcon size={12} />
              </div>
              <div className="task-card__content">
                <strong>
                  {item.hiveName} · {item.type}
                </strong>
                <p>
                  {item.method} · {formatDate(item.date)}
                </p>
                {item.notes ? <small>{item.notes}</small> : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
