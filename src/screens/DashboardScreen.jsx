import HiveCard from "../components/HiveCard";
import StatCard from "../components/StatCard";
import {
  AlertIcon,
  ChevronRightIcon,
  HiveIcon,
  MapIcon,
  SunIcon,
} from "../components/Icons";
import { daysSince } from "../utils/date";

function Sparkline({ values, color }) {
  const max = Math.max(...values);
  return (
    <div className="sparkline" aria-hidden="true">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          style={{
            height: `${18 + (value / max) * 18}px`,
            background: index === values.length - 1 ? color : `${color}55`,
          }}
        />
      ))}
    </div>
  );
}

export default function DashboardScreen({
  currentMonth,
  hives,
  nectar,
  queenColors,
  tip,
  weather,
  summary,
  onOpenHive,
  onOpenScreen,
}) {
  const alerts = hives.filter((hive) => {
    const inspectionTooOld = daysSince(hive.lastInspection) > 14;
    const swarmRisk = hive.notes.some((note) => note.text.toLowerCase().includes("schwarm"));
    return inspectionTooOld || swarmRisk;
  });

  return (
    <div className="screen-stack">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Saison-Rhythmus</p>
          <h2>8 Wochen am Stock dran geblieben</h2>
          <p>
            Deine iPhone-Ansicht priorisiert genau die naechsten Schritte, nicht den
            ganzen Overhead.
          </p>
        </div>
        <div className="hero-card__badge">4 bis zum Achievement</div>
      </section>

      <section className="stats-grid">
        <StatCard label="Voelker" value={summary.totalHives} hint="aktiv" />
        <StatCard label="Honig 2025" value={`${summary.totalHoney.toFixed(0)} kg`} hint="+12%" />
        <StatCard
          label="Geplant"
          value={summary.pendingTreatments}
          hint="Treatments"
          accent={summary.pendingTreatments ? "var(--amber-500)" : "var(--green-500)"}
        />
        <StatCard label="Durchschnitt" value={`${summary.avgWeight} kg`} hint="Stockgewicht" />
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
          <button type="button" className="link-button">
            {tip.action}
          </button>
        </section>
      ) : null}

      <button type="button" className="panel panel--pressable" onClick={() => onOpenScreen("conditions")}>
        <div className="panel__row">
          <div className="panel__title">
            <span className="section-icon">
              <SunIcon size={16} />
            </span>
            Flugwetter
          </div>
          <ChevronRightIcon />
        </div>
        <div className="weather-quick-grid">
          {weather.map((item) => (
            <div key={item.day} className="weather-chip">
              <span>{item.day}</span>
              <strong>{item.temp}°</strong>
              <small>{item.icon}</small>
            </div>
          ))}
        </div>
      </button>

      <section className="panel">
        <div className="panel__title">
          <span className="section-icon">
            <MapIcon size={16} />
          </span>
          Trachtkalender
        </div>
        <div className="nectar-chart">
          {nectar.map((entry, index) => (
            <div key={entry.month} className={`nectar-chart__bar ${index === currentMonth ? "is-current" : ""}`}>
              <div style={{ height: `${14 + entry.intensity * 10}px` }} />
              <span>{entry.month}</span>
            </div>
          ))}
        </div>
        {nectar[currentMonth]?.plants?.length ? (
          <div className="pill-row">
            {nectar[currentMonth].plants.map((plant) => (
              <span key={plant} className="status-pill status-pill--warm">
                {plant}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      {alerts.length ? (
        <section className="screen-group">
          <div className="section-heading">
            <AlertIcon size={16} />
            Hinweise
          </div>
          {alerts.map((hive) => (
            <button key={hive.id} type="button" className="alert-card" onClick={() => onOpenHive(hive.id)}>
              <div>
                <strong>{hive.name}</strong>
                <p>
                  {daysSince(hive.lastInspection) > 14
                    ? `Letzte Durchsicht vor ${daysSince(hive.lastInspection)} Tagen.`
                    : "Notiz deutet auf Schwarmstimmung hin."}
                </p>
              </div>
              <ChevronRightIcon />
            </button>
          ))}
        </section>
      ) : null}

      <section className="screen-group">
        <div className="section-heading">
          <HiveIcon size={16} />
          Live-Sensoren
        </div>
        <div className="sensor-strip">
          {hives.map((hive) => (
            <button key={hive.id} type="button" className="sensor-card" onClick={() => onOpenHive(hive.id)}>
              <div className="sensor-card__head">
                <div className="sensor-card__dot" style={{ background: hive.color }}>
                  {hive.number}
                </div>
                <div>
                  <strong>{hive.name}</strong>
                  <p>{hive.sensors.temperature.at(-1)} °C innen</p>
                </div>
              </div>
              <div className="sensor-card__stats">
                <span>{hive.sensors.weight.at(-1).toFixed(1)} kg</span>
                <span>{hive.sensors.humidity.at(-1)} %</span>
              </div>
              <Sparkline values={hive.sensors.weight} color={hive.color} />
            </button>
          ))}
        </div>
      </section>

      <section className="screen-group">
        <div className="section-heading">
          <HiveIcon size={16} />
          Meine Voelker
        </div>
        <div className="card-list">
          {hives.map((hive) => (
            <HiveCard
              key={hive.id}
              hive={hive}
              queenColor={queenColors[hive.queenColor]}
              hasAlert={hive.notes.some((note) => note.text.toLowerCase().includes("schwarm"))}
              onOpen={onOpenHive}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
