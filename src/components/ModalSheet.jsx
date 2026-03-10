export default function ModalSheet({ title, children, onClose }) {
  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet__handle" />
        <div className="sheet__header">
          <h2>{title}</h2>
          <button type="button" className="ghost-button" onClick={onClose}>
            Schliessen
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
