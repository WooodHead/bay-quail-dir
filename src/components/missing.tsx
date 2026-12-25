export function MissingPage() {
  return (
    <main className="bq-main">
      <div className="bq-panel" style={{ maxWidth: 480, margin: "40px auto", textAlign: "center" }}>
        <h1 style={{ fontSize: 28, marginBottom: 10 }}>Page not found (404)</h1>
        <p style={{ color: "var(--bq-ink-muted)", marginBottom: 18 }}>The page you requested does not exist on BayQuail.</p>
        <a className="bq-btn bq-btn-navy" href="/">Back to directory</a>
      </div>
    </main>
  );
}
