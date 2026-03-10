import { MapIcon, SunIcon } from "../components/Icons";

export default function ConditionsScreen({ weather, nectar, currentMonth }) {
  return (
    <div className="screen-stack">
      <section className="hero-card hero-card--weather">
        <div>
          <p className="eyebrow">Hamburg heute</p>
          <h2>{weather[0].temp}° und gute Flugfenster</h2>
          <p>{weather[0].status}. Leichter Wind, die Stockarbeiten koennen kurz ausfallen.</p>
        </div>
      </section>

      <section className="screen-group">
        <div className="section-heading">
          <SunIcon size={16} />
          5-Tage-Ueberblick
        </div>
        <div className="weather-list">
          {weather.map((entry) => (
            <article key={entry.day} className="weather-card">
              <div>
                <p>{entry.day}</p>
                <strong>{entry.temp}°</strong>
              </div>
              <div className="weather-card__meta">
                <span>{entry.icon}</span>
                <small>{entry.wind} km/h Wind</small>
                <small>{entry.rain}% Regen</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__title">
          <span className="section-icon">
            <MapIcon size={16} />
          </span>
          Trachtprognose
        </div>
        <div className="nectar-chart">
          {nectar.map((entry, index) => (
            <div key={entry.month} className={`nectar-chart__bar ${index === currentMonth ? "is-current" : ""}`}>
              <div style={{ height: `${14 + entry.intensity * 10}px` }} />
              <span>{entry.month}</span>
            </div>
          ))}
        </div>
        <p className="soft-text">
          Aktuell stark: {nectar[currentMonth].plants.join(", ")}. Erste Pollenquellen und
          kurze Durchsichten priorisieren.
        </p>
      </section>

      <section className="panel">
        <div className="panel__title">
          <span className="section-icon">
            <MapIcon size={16} />
          </span>
          Flugradius
        </div>
        <div className="radius-visual">
          <div className="radius-visual__center" />
          <div className="radius-visual__ring radius-visual__ring--small">
            <span>500 m</span>
          </div>
          <div className="radius-visual__ring radius-visual__ring--medium">
            <span>1 km</span>
          </div>
          <div className="radius-visual__ring radius-visual__ring--large">
            <span>3 km</span>
          </div>
        </div>
      </section>
    </div>
  );
}
