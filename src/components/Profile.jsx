import Portrait from "./Portrait";
import { avatars, quests, level, titles, currentTitle } from "../journal";

export default function Profile({
  user,
  stats,
  update,
  open,
  close,
  signOut,
  guest,
  importKeys,
}) {
  const { xp, realms, completed, achievements, resume } = stats;
  const unlocked = titles.filter(([min]) => min <= xp);
  const title = unlocked.some(([, name]) => name === user.equipped)
    ? user.equipped
    : currentTitle(xp);
  return (
    <section className="journal" aria-label="Explorer journal">
      <div className="journalWrap">
        <nav>
          <button onClick={close} autoFocus>
            ← Back to Realms
          </button>
          <small>L3PTARA</small>
        </nav>
        <div className="journalTop">
          <article className="glass identity">
            <div className="who">
              {user.photo ? (
                <img className="portrait" src={user.photo} alt="" />
              ) : (
                <span className="avatarIcon">{avatars[user.avatar || 0]}</span>
              )}
              <div>
                <small>EXPLORER JOURNAL</small>
                <h1>{user.displayName || user.username}</h1>
                <p>{title}</p>
              </div>
            </div>
            <div className="levelLine">
              <b>Level {level(xp)}</b>
              <span>
                {xp} XP · {100 - (xp % 100)} to next level
              </span>
            </div>
            <progress value={xp % 100} max="100" aria-label="Level progress" />
            <details>
              <summary>Edit profile</summary>
              <Portrait update={update} photo={user.photo} />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  const displayName = form.get("name").trim();
                  if (!displayName) return;
                  update({
                    displayName,
                    avatar: Number(form.get("avatar")),
                    equipped: form.get("title"),
                  });
                  e.currentTarget.parentElement.open = false;
                }}
              >
                <label>
                  Display name
                  <input
                    name="name"
                    maxLength={32}
                    required
                    defaultValue={(user.displayName || user.username).slice(
                      0,
                      32,
                    )}
                  />
                </label>
                <label>
                  Avatar
                  <select name="avatar" defaultValue={user.avatar || 0}>
                    {avatars.map((icon, i) => (
                      <option key={icon} value={i}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Title
                  <select name="title" defaultValue={user.equipped || ""}>
                    <option value="">Highest unlocked</option>
                    {unlocked.map(([, name]) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
                <button>Save profile</button>
              </form>
            </details>
          </article>
          {resume ? (
            <button className="glass journey" onClick={() => open(resume.id)}>
              <small>CONTINUE QUEST · {resume.name}</small>
              <h2>{resume.next.title}</h2>
              <p>
                {resume.next.difficulty} · {resume.next.concepts.join(" · ")}
              </p>
              <strong>Open quest →</strong>
            </button>
          ) : (
            <article className="glass">
              <h2>All realms complete</h2>
              <p>All {quests.length} quests solved.</p>
            </article>
          )}
        </div>
        <div className="levelLine">
          <h2>Realm progress</h2>
          <span>
            {completed.length} / {quests.length} solved
          </span>
        </div>
        <div className="regions">
          {realms.map((r) => (
            <button
              className={"glass region " + r.id}
              key={r.id}
              onClick={() => open(r.id)}
            >
              <img src={"/" + r.id + ".webp"} alt="" />
              <h3>{r.name}</h3>
              <p>
                {r.count} / {r.problems.length} solved
              </p>
              <progress
                aria-label={r.name}
                value={r.count}
                max={r.problems.length}
              />
              {r.crest && <p>✦ Crest earned {r.earned}</p>}
            </button>
          ))}
        </div>
        <div className="journalBottom">
          <article className="glass">
            <h3>Recent solves</h3>
            {!completed.length && <p>Your first solve will appear here.</p>}
            {completed
              .slice(-5)
              .reverse()
              .map((key) => {
                const q = quests.find((q) => q.key === key);
                return (
                  q && (
                    <a
                      key={key}
                      href={q.leetcode}
                      target="_blank"
                      rel="noreferrer"
                    >
                      ✓ {q.title} ↗
                    </a>
                  )
                );
              })}
          </article>
          <article className="glass">
            <h3>Achievements</h3>
            {achievements.length ? (
              achievements.map((a) => <p key={a}>✦ {a}</p>)
            ) : (
              <p>Complete your first quest to earn First Blood.</p>
            )}
          </article>
        </div>
        {realms.every((r) => r.crest) && (
          <section className="glass">
            <h3>Four beacons · Mixed challenge</h3>
            {realms.map((r) => {
              const q = r.problems.at(-1);
              return (
                <p key={q.key}>
                  <a target="_blank" rel="noreferrer" href={q.leetcode}>
                    {q.title} ↗
                  </a>
                  {completed.includes(q.key) ? (
                    " ✓"
                  ) : (
                    <button onClick={() => update({ completed: [q.key] })}>
                      Mark solved
                    </button>
                  )}
                </p>
              );
            })}
          </section>
        )}
        <div className="accountLine">
          {" "}
          {importKeys.length > 0 && (
            <button onClick={() => update({ completed: importKeys })}>
              Import {importKeys.length} previous local solves
            </button>
          )}
          <p className="session">
            {guest
              ? "Progress is stored on this browser."
              : "Signed in as " + user.username}
          </p>
          <button onClick={signOut}>
            {guest ? "Back to login" : "Sign out"}
          </button>
        </div>
      </div>
    </section>
  );
}
