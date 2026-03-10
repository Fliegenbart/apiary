export default function AuthScreen({
  mode,
  values,
  onModeChange,
  onChange,
  onSubmit,
  loading,
  error,
  apiMessage,
  invitePreview,
}) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">Apiary OS Account</p>
        <h1>{mode === "login" ? "Einloggen" : "Account anlegen"}</h1>
        <p className="auth-copy">
          {mode === "login"
            ? "Melde dich an, um auf deine Voelker, Freigaben und serverseitigen Daten zuzugreifen."
            : "Der erste Account uebernimmt automatisch die bisherigen Demo-Bestaende. Weitere Accounts koennen danach eingeladen werden."}
        </p>

        {invitePreview ? (
          <div className={`auth-alert ${invitePreview.error ? "auth-alert--error" : ""}`}>
            {invitePreview.error ? (
              invitePreview.error
            ) : (
              <>
                Einladung zu <strong>{invitePreview.hive.name}</strong> als{" "}
                <strong>{invitePreview.role}</strong>
                {invitePreview.invitedEmail ? ` · ${invitePreview.invitedEmail}` : ""}
              </>
            )}
          </div>
        ) : null}

        {apiMessage ? <div className="auth-alert">{apiMessage}</div> : null}
        {error ? <div className="auth-alert auth-alert--error">{error}</div> : null}

        <div className="tabs">
          <button
            type="button"
            className={`tab ${mode === "login" ? "is-active" : ""}`}
            onClick={() => onModeChange("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab ${mode === "register" ? "is-active" : ""}`}
            onClick={() => onModeChange("register")}
          >
            Registrierung
          </button>
        </div>

        <form className="sheet-form" onSubmit={onSubmit}>
          {mode === "register" ? (
            <label className="field">
              <span>Name</span>
              <input
                type="text"
                name="name"
                value={values.name}
                onChange={onChange}
                placeholder="Dein Name"
                autoComplete="name"
              />
            </label>
          ) : null}

          <label className="field">
            <span>E-Mail</span>
            <input
              type="email"
              name="email"
              value={values.email}
              onChange={onChange}
              placeholder="name@imkerei.de"
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Passwort</span>
            <input
              type="password"
              name="password"
              value={values.password}
              onChange={onChange}
              placeholder="Mindestens 8 Zeichen"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </label>

          <button type="submit" className="primary-button primary-button--full" disabled={loading}>
            {loading
              ? "Bitte warten..."
              : mode === "login"
                ? "Einloggen"
                : "Account erstellen"}
          </button>
        </form>
      </div>
    </div>
  );
}
