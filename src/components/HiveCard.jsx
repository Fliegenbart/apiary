import { ChevronRightIcon } from "./Icons";
import { daysSince } from "../utils/date";

export default function HiveCard({ hive, onOpen, queenColor, hasAlert }) {
  return (
    <button type="button" className="hive-card" onClick={() => onOpen(hive.id)}>
      <div className="hive-card__badge" style={{ background: hive.color }}>
        <span>{hive.number}</span>
        <i style={{ background: queenColor }} />
      </div>
      <div className="hive-card__content">
        <div className="hive-card__topline">
          <strong>{hive.name}</strong>
          {hasAlert ? <span className="status-pill status-pill--alert">Schwarm</span> : null}
        </div>
        <p>{hive.location}</p>
        <div className="hive-card__meta">
          <span className={`status-pill status-pill--${hive.strength}`}>{hive.strength}</span>
          <span className="status-pill">{hive.supers} Zargen</span>
          <span className="status-pill">{daysSince(hive.lastInspection)} d</span>
        </div>
      </div>
      <span className="hive-card__arrow">
        <ChevronRightIcon />
      </span>
    </button>
  );
}
