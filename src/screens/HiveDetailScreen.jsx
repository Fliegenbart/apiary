import {
  AlertIcon,
  CameraIcon,
  CheckIcon,
  ChevronLeftIcon,
  HiveIcon,
  JarIcon,
  MapIcon,
  MicIcon,
} from "../components/Icons";
import { formatDate } from "../utils/date";

function DetailTabs({ active, onChange }) {
  const items = [
    { value: "log", label: "Log" },
    { value: "treatments", label: "Plan" },
    { value: "queen", label: "Koenigin" },
    { value: "camera", label: "Analyse" },
    { value: "sensors", label: "Sensoren" },
    { value: "voice", label: "Sprache" },
    { value: "honey", label: "Honig" },
    { value: "qr", label: "QR" },
  ];

  return (
    <div className="tabs tabs--compact">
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

function MetricChart({ label, value, unit, values, tone }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return (
    <article className="sensor-metric">
      <p>{label}</p>
      <strong>
        {value}
        <small>{unit}</small>
      </strong>
      <div className="mini-bars">
        {values.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className={`mini-bars__item mini-bars__item--${tone}`}
            style={{ height: `${10 + ((item - min) / (max - min + 0.01)) * 30}px` }}
          />
        ))}
      </div>
    </article>
  );
}

function qrPattern(input) {
  const chars = Array.from(input);
  return Array.from({ length: 64 }, (_, index) => {
    const row = Math.floor(index / 8);
    const col = index % 8;
    const finder = (row < 3 && col < 3) || (row < 3 && col > 4) || (row > 4 && col < 3);
    if (finder) {
      return true;
    }
    const char = chars[index % chars.length].charCodeAt(0);
    return ((char + row + col) % 2) === 0;
  });
}

function waveform(label) {
  return Array.from({ length: 18 }, (_, index) => {
    const char = label.charCodeAt(index % label.length);
    return 8 + ((char + index * 7) % 18);
  });
}

export default function HiveDetailScreen({
  hive,
  queenColors,
  tab,
  onTabChange,
  onBack,
  onOpenModal,
  cameraInsight,
  isAnalyzing,
  recording,
  canEdit,
  currentUserRole,
  nativeRecordingPreview,
  cameraCapturePreview,
}) {
  const pattern = qrPattern(hive.qrCode);

  return (
    <div className="screen-stack">
      <button type="button" className="back-button" onClick={onBack}>
        <ChevronLeftIcon size={18} />
        Zurueck
      </button>

      <section className="hero-card hero-card--compact">
        <div className="hero-card__hive">
          <div className="hive-card__badge" style={{ background: hive.color }}>
            <span>{hive.number}</span>
            <i style={{ background: queenColors[hive.queenColor] }} />
          </div>
          <div>
            <p className="eyebrow">{hive.location}</p>
            <h2>{hive.name}</h2>
            <p>
              {hive.frames} Rähmchen · {hive.supers} Zargen · Koenigin {hive.queenName}
            </p>
          </div>
        </div>
        <div className="pill-row">
          <span className="status-pill">{currentUserRole}</span>
          {!canEdit ? <span className="status-pill status-pill--warm">Read only</span> : null}
        </div>
      </section>

      <DetailTabs active={tab} onChange={onTabChange} />

      {tab === "log" ? (
        <section className="screen-stack">
          <button type="button" className="primary-button primary-button--full" onClick={() => onOpenModal("note")} disabled={!canEdit}>
            Neuer Eintrag
          </button>
          {!canEdit ? <article className="panel"><p className="soft-text">Du kannst dieses Volk lesen, aber keine Logbucheinträge anlegen.</p></article> : null}
          <div className="card-list">
            {hive.notes.map((note) => (
              <article key={note.id} className="timeline-card">
                <span className={`timeline-card__dot timeline-card__dot--${note.type}`} />
                <div>
                  <strong>{formatDate(note.date)}</strong>
                  <p>{note.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "treatments" ? (
        <section className="screen-stack">
          <button type="button" className="primary-button primary-button--full" onClick={() => onOpenModal("treatment")} disabled={!canEdit}>
            Behandlung planen
          </button>
          {!canEdit ? <article className="panel"><p className="soft-text">Behandlungsplanung ist nur fuer Editor, Admin oder Owner freigeschaltet.</p></article> : null}
          <div className="card-list">
            {hive.treatments.map((treatment) => (
              <article key={treatment.id} className="task-card">
                <div className={`task-card__icon ${treatment.status === "done" ? "task-card__icon--done" : "task-card__icon--planned"}`}>
                  {treatment.status === "done" ? <CheckIcon size={12} /> : hive.number}
                </div>
                <div className="task-card__content">
                  <strong>{treatment.type}</strong>
                  <p>
                    {treatment.method} · {formatDate(treatment.date)}
                  </p>
                  <small>{treatment.dose}</small>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "queen" ? (
        <section className="screen-stack">
          <article className="panel">
            <div className="panel__title">
              <HiveIcon size={16} />
              Aktuelle Koenigin
            </div>
            <div className="queen-summary">
              <span className="queen-summary__dot" style={{ background: queenColors[hive.queenColor] }} />
              <div>
                <strong>{hive.queenName}</strong>
                <p>{hive.queenYear} · gezeichnet {hive.queenColor}</p>
              </div>
            </div>
          </article>
          <div className="card-list">
            {hive.queenHistory.map((queen, index) => (
              <article key={`${queen.name}-${queen.year}`} className="member-card">
                <span className="queen-summary__dot" style={{ background: queenColors[queen.color] }} />
                <div className="member-card__body">
                  <strong>{queen.name}</strong>
                  <p>
                    {queen.year} · {queen.origin}
                  </p>
                  <small>{queen.notes}</small>
                </div>
                {index === 0 ? <span className="status-pill status-pill--stark">Aktiv</span> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "camera" ? (
        <section className="screen-stack">
          <button type="button" className="camera-card" onClick={() => onOpenModal("camera")} disabled={isAnalyzing || !canEdit}>
            <CameraIcon size={28} />
            <strong>{isAnalyzing ? "Foto wird analysiert..." : "Brutwabe fotografieren"}</strong>
            <p>Die iPhone-App oeffnet jetzt direkt die Kamera und analysiert danach serverseitig.</p>
          </button>
          {!canEdit ? <article className="panel"><p className="soft-text">Analyse starten duerfen nur Personen mit Schreibrechten.</p></article> : null}
          {cameraCapturePreview ? (
            <article className="panel">
              <div className="panel__row">
                <strong>Letztes Kamera-Foto</strong>
                <small>{cameraCapturePreview.format}</small>
              </div>
              <img className="capture-preview" src={cameraCapturePreview.previewUrl} alt={`Aufnahme von ${hive.name}`} />
            </article>
          ) : null}
          {cameraInsight ? (
            <article className="panel">
              <div className="panel__row">
                <div className="panel__title">
                  <AlertIcon size={16} />
                  Letzte Analyse
                </div>
                <span className="status-pill status-pill--stark">{cameraInsight.confidence}%</span>
              </div>
              <div className="analysis-grid">
                <div>
                  <span>Gesundheit</span>
                  <strong>{cameraInsight.health}</strong>
                </div>
                <div>
                  <span>Brutbild</span>
                  <strong>{cameraInsight.brood}</strong>
                </div>
                <div>
                  <span>Varroa</span>
                  <strong>{cameraInsight.varroa}</strong>
                </div>
                <div>
                  <span>Hinweis</span>
                  <strong>{cameraInsight.issues}</strong>
                </div>
              </div>
            </article>
          ) : null}
          {hive.photos.length ? (
            <div className="card-list">
              {hive.photos.map((photo) => (
                <article key={photo.id} className="panel">
                  <div className="panel__row">
                    <strong>{photo.label}</strong>
                    <small>{formatDate(photo.date)}</small>
                  </div>
                  {photo.imageUrl ? (
                    <img className="capture-preview" src={photo.imageUrl} alt={`${photo.label} aus ${hive.name}`} />
                  ) : null}
                  <p className="soft-text">
                    {photo.analysis.brood}
                    {photo.analysis.issues ? ` · ${photo.analysis.issues}` : ""}
                  </p>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {tab === "sensors" ? (
        <section className="screen-stack">
          <div className="metrics-grid">
            <MetricChart
              label="Gewicht"
              value={hive.sensors.weight.at(-1).toFixed(1)}
              unit="kg"
              values={hive.sensors.weight}
              tone="amber"
            />
            <MetricChart
              label="Temperatur"
              value={hive.sensors.temperature.at(-1)}
              unit="°C"
              values={hive.sensors.temperature}
              tone="red"
            />
            <MetricChart
              label="Feuchte"
              value={hive.sensors.humidity.at(-1)}
              unit="%"
              values={hive.sensors.humidity}
              tone="blue"
            />
          </div>
          <article className="panel">
            <div className="panel__title">
              <MapIcon size={16} />
              7-Tage-Einschaetzung
            </div>
            <p className="soft-text">
              {(
                hive.sensors.weight.at(-1) - hive.sensors.weight[0]
              ).toFixed(1)}{" "}
              kg Gewichtsentwicklung in 7 Tagen. Gute Tracht, Honigraum im Blick behalten.
            </p>
          </article>
        </section>
      ) : null}

      {tab === "voice" ? (
        <section className="screen-stack">
          <button type="button" className="primary-button primary-button--full" onClick={() => onOpenModal("voice")} disabled={!canEdit}>
            <MicIcon size={16} />
            Sprachmemo aufnehmen
          </button>
          {!canEdit ? <article className="panel"><p className="soft-text">Sprachnotizen aufnehmen ist fuer dieses Konto deaktiviert.</p></article> : null}
          <div className="card-list">
            {nativeRecordingPreview ? (
              <article className="panel">
                <div className="panel__row">
                  <strong>Letzte iPhone-Aufnahme</strong>
                  <small>{nativeRecordingPreview.durationLabel}</small>
                </div>
                <audio className="audio-player" controls src={nativeRecordingPreview.audioUrl}>
                  Dein Browser unterstuetzt keine Audiowiedergabe.
                </audio>
                <p className="soft-text">Dateigroesse {nativeRecordingPreview.sizeLabel}</p>
              </article>
            ) : null}
            {hive.voiceNotes.length ? (
              hive.voiceNotes.map((entry) => (
                <article key={entry.id} className="voice-card">
                  <div className="voice-card__icon">
                    <MicIcon size={16} />
                  </div>
                  <div className="voice-card__body">
                    <strong>{entry.label}</strong>
                    <p>
                      {formatDate(entry.date)} · {entry.duration}
                    </p>
                    <div className="waveform">
                      {waveform(entry.label).map((height, index) => (
                        <span key={`${height}-${index}`} style={{ height: `${height}px` }} />
                      ))}
                    </div>
                    {entry.audioUrl ? (
                      <audio className="audio-player" controls src={entry.audioUrl}>
                        Dein Browser unterstuetzt keine Audiowiedergabe.
                      </audio>
                    ) : null}
                    {entry.text ? <small>{entry.text}</small> : null}
                  </div>
                </article>
              ))
            ) : (
              <article className="panel">
                <p className="soft-text">
                  Noch keine Sprachnotizen. Aufnahme und Timer sind jetzt sauber im App-State
                  gekapselt.
                </p>
              </article>
            )}
            {recording.active ? (
              <article className="panel panel--danger">
                <strong>Aufnahme laeuft</strong>
                <p>{recording.seconds} Sekunden live fuer {hive.name}</p>
              </article>
            ) : null}
          </div>
        </section>
      ) : null}

      {tab === "honey" ? (
        <div className="card-list">
          {hive.honeyHarvests.length ? (
            hive.honeyHarvests.map((entry) => (
              <article key={entry.year} className="panel">
                <div className="panel__row">
                  <div className="panel__title">
                    <JarIcon size={16} />
                    Ernte {entry.year}
                  </div>
                  <strong>{entry.total} kg</strong>
                </div>
                <div className="compare-list">
                  {[
                    { label: "Fruehtracht", value: entry.spring, max: entry.total, className: "amber" },
                    { label: "Sommertracht", value: entry.summer, max: entry.total, className: "green" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="compare-list__row">
                        <span>{item.label}</span>
                        <strong>{item.value} kg</strong>
                      </div>
                      <div className="progress-bar">
                        <span className={`progress-bar__fill progress-bar__fill--${item.className}`} style={{ width: `${(item.value / item.max) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))
          ) : (
            <article className="panel">
              <p className="soft-text">Noch keine Erntedaten fuer dieses Volk.</p>
            </article>
          )}
        </div>
      ) : null}

      {tab === "qr" ? (
        <article className="panel panel--centered">
          <div className="qr-grid">
            {pattern.map((on, index) => (
              <span key={`${hive.qrCode}-${index}`} className={on ? "is-on" : ""} />
            ))}
          </div>
          <strong>{hive.qrCode}</strong>
          <p className="soft-text">Am Deckel scannen oder auf NFC-Tag spiegeln.</p>
        </article>
      ) : null}
    </div>
  );
}
