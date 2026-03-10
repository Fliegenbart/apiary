export default function StatCard({ label, value, hint, accent = "var(--text-primary)" }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong style={{ color: accent }}>{value}</strong>
      {hint ? <span>{hint}</span> : null}
    </article>
  );
}
