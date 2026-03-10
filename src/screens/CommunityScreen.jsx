import { PlusIcon, ShareIcon, UsersIcon } from "../components/Icons";

function Tabs({ active, onChange, items }) {
  return (
    <div className="tabs">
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

export default function CommunityScreen({
  tab,
  onChangeTab,
  feed,
  exchangeItems,
  currentUser,
  memberHives,
  inviteForm,
  onInviteFormChange,
  onInviteMember,
  onLogout,
  memberMessage,
  linkForm,
  onLinkFormChange,
  onCreateInviteLink,
  latestInvite,
  deleteAccountForm,
  onDeleteAccountFormChange,
  onDeleteAccount,
  deleteAccountState,
}) {
  const manageableHives = memberHives.filter(
    (hive) => hive.currentUserRole === "owner" || hive.currentUserRole === "admin",
  );
  const ownedHives = memberHives.filter((hive) => hive.currentUserRole === "owner");
  const affectedMembers = ownedHives.reduce((sum, hive) => sum + Math.max(hive.members.length - 1, 0), 0);

  return (
    <div className="screen-stack">
      <section className="hero-card hero-card--compact">
        <div>
          <p className="eyebrow">Kiez-Imkerei</p>
          <h2>Community zuerst, nicht als Nebenseite</h2>
          <p>Mobil kuratierte Beitraege, Tausch und Vereinskontakte ohne Tabellenoptik.</p>
        </div>
      </section>

      <Tabs
        active={tab}
        onChange={onChangeTab}
        items={[
          { value: "feed", label: "Feed" },
          { value: "swarm", label: "Schwarm" },
          { value: "exchange", label: "Tausch" },
          { value: "members", label: "Verein" },
        ]}
      />

      {tab === "feed" ? (
        <>
          <button type="button" className="primary-button primary-button--full">
            <PlusIcon size={14} />
            Beitrag teilen
          </button>
          <div className="card-list">
            {feed.map((entry) => (
              <article key={entry.id} className="feed-card">
                <div className="feed-card__header">
                  <div className="member-card__avatar">{entry.user[0]}</div>
                  <div>
                    <strong>{entry.user}</strong>
                    <p>
                      {entry.area} · {entry.time}
                    </p>
                  </div>
                  <span className="status-pill">{entry.type}</span>
                </div>
                <p className="feed-card__text">{entry.text}</p>
                <div className="feed-card__actions">
                  <button type="button">{entry.likes} Likes</button>
                  <button type="button">Kommentar</button>
                  <button type="button">
                    <ShareIcon size={12} />
                    Teilen
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {tab === "swarm" ? (
        <div className="screen-stack">
          <section className="panel panel--danger">
            <div className="panel__title">Schwarm-Alerts</div>
            <p>Push-Hinweise fuer neue Meldungen in deinem Radius aktivieren.</p>
            <button type="button" className="secondary-button">
              Alarm einschalten
            </button>
          </section>
          <section className="panel">
            <div className="task-list">
              <div className="task-list__item task-list__item--split">
                <div>
                  <strong>Ottensen, Am Fischmarkt</strong>
                  <p>vor 2 h · offen</p>
                </div>
                <span className="status-pill status-pill--alert">Offen</span>
              </div>
              <div className="task-list__item task-list__item--split">
                <div>
                  <strong>Eimsbuettel, Eppendorfer Weg</strong>
                  <p>vor 6 h · gefangen</p>
                </div>
                <span className="status-pill status-pill--stark">Erledigt</span>
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {tab === "exchange" ? (
        <section className="panel">
          <div className="task-list">
            {exchangeItems.map((item) => (
              <div key={item.id} className="task-list__item task-list__item--split">
                <div>
                  <span className={`status-pill ${item.mode === "Biete" ? "status-pill--stark" : "status-pill--warm"}`}>
                    {item.mode}
                  </span>
                  <strong>{item.item}</strong>
                  <p>
                    {item.user} · {item.area}
                  </p>
                </div>
                <button type="button" className="secondary-button">
                  Kontakt
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "members" ? (
        <section className="screen-stack">
          <section className="panel">
            <div className="panel__row">
              <div className="panel__title">
                <UsersIcon size={16} />
                Teamzugang
              </div>
              <button type="button" className="secondary-button secondary-button--small" onClick={onLogout}>
                Abmelden
              </button>
            </div>
            <p>
              Angemeldet als <strong>{currentUser?.name}</strong> · {currentUser?.email}
            </p>
            <p className="soft-text">
              Owner und Admins koennen Mitglieder einladen. Viewer sehen die Teamstruktur, aber keine Invite-Aktionen.
            </p>
          </section>

          <section className="panel">
            <div className="panel__title">Mitglied einladen</div>
            {memberMessage ? <p className="soft-text">{memberMessage}</p> : null}
            {manageableHives.length ? (
              <form className="member-invite-form" onSubmit={onInviteMember}>
                <label className="field">
                  <span>Volk</span>
                  <select name="hiveId" value={inviteForm.hiveId} onChange={onInviteFormChange}>
                    {manageableHives.map((hive) => (
                      <option key={hive.id} value={hive.id}>
                        {hive.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>E-Mail</span>
                  <input
                    type="email"
                    name="email"
                    value={inviteForm.email}
                    onChange={onInviteFormChange}
                    placeholder="mitglied@beispiel.de"
                  />
                </label>
                <label className="field">
                  <span>Rolle</span>
                  <select name="role" value={inviteForm.role} onChange={onInviteFormChange}>
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <button type="submit" className="primary-button">
                  Einladen
                </button>
              </form>
            ) : (
              <p className="soft-text">
                Du brauchst fuer Einladungen die Rolle Owner oder Admin.
              </p>
            )}
          </section>

          <section className="panel">
            <div className="panel__title">Invite-Link erzeugen</div>
            <p className="soft-text">
              Damit kann sich jemand registrieren oder einloggen und das Volk direkt annehmen.
            </p>
            {manageableHives.length ? (
              <form className="member-invite-form" onSubmit={onCreateInviteLink}>
                <label className="field">
                  <span>Volk</span>
                  <select name="hiveId" value={linkForm.hiveId} onChange={onLinkFormChange}>
                    {manageableHives.map((hive) => (
                      <option key={hive.id} value={hive.id}>
                        {hive.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Ziel-E-Mail optional</span>
                  <input
                    type="email"
                    name="email"
                    value={linkForm.email}
                    onChange={onLinkFormChange}
                    placeholder="leer = offener Invite-Link"
                  />
                </label>
                <label className="field">
                  <span>Rolle</span>
                  <select name="role" value={linkForm.role} onChange={onLinkFormChange}>
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <button type="submit" className="primary-button">
                  Link erzeugen
                </button>
              </form>
            ) : (
              <p className="soft-text">
                Invite-Links koennen nur Owner oder Admins erstellen.
              </p>
            )}
            {latestInvite ? (
              <div className="invite-link-card">
                <strong>Letzter Invite-Link</strong>
                <p className="soft-text">
                  {latestInvite.hive.name} · {latestInvite.role}
                  {latestInvite.invitedEmail ? ` · ${latestInvite.invitedEmail}` : ""}
                </p>
                <a className="invite-link-url" href={latestInvite.inviteUrl} target="_blank" rel="noreferrer">
                  {latestInvite.inviteUrl}
                </a>
              </div>
            ) : null}
          </section>

          <div className="card-list">
            {memberHives.map((hive) => (
              <article key={hive.id} className="panel">
                <div className="panel__row">
                  <strong>{hive.name}</strong>
                  <span className="status-pill">{hive.currentUserRole}</span>
                </div>
                <div className="card-list">
                  {hive.members.map((member) => (
                    <article key={`${hive.id}-${member.id}`} className="member-card">
                      <div className="member-card__avatar">{member.name[0]}</div>
                      <div className="member-card__body">
                        <strong>{member.name}</strong>
                        <p>{member.email}</p>
                        <small>{member.role}</small>
                      </div>
                    </article>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <section className="panel panel--danger">
            <div className="panel__title">Account loeschen</div>
            <p className="soft-text">
              Apple verlangt, dass ein Account direkt in der App geloescht werden kann. Dieser Schritt entfernt dein Konto dauerhaft.
            </p>
            <p className="soft-text">
              Eigene Voelker: <strong>{ownedHives.length}</strong> · betroffene Teammitglieder: <strong>{affectedMembers}</strong>
            </p>
            {deleteAccountState.error ? (
              <p className="soft-text delete-account-error">{deleteAccountState.error}</p>
            ) : null}
            <form className="member-invite-form" onSubmit={onDeleteAccount}>
              <label className="field">
                <span>Passwort bestaetigen</span>
                <input
                  type="password"
                  name="password"
                  value={deleteAccountForm.password}
                  onChange={onDeleteAccountFormChange}
                  placeholder="Aktuelles Passwort"
                  autoComplete="current-password"
                />
              </label>
              <label className="field">
                <span>Zur Bestaetigung LOESCHEN eingeben</span>
                <input
                  type="text"
                  name="confirmation"
                  value={deleteAccountForm.confirmation}
                  onChange={onDeleteAccountFormChange}
                  placeholder="LOESCHEN"
                  autoCapitalize="characters"
                />
              </label>
              <button type="submit" className="danger-button" disabled={deleteAccountState.loading}>
                {deleteAccountState.loading ? "Account wird geloescht..." : "Account dauerhaft loeschen"}
              </button>
            </form>
          </section>
        </section>
      ) : null}
    </div>
  );
}
