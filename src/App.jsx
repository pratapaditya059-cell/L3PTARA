import Sage from "./components/Sage";
import "./journal.css";
import { lazy, Suspense, useEffect, useState } from "react";
import Login from "./Login";
import RealmPanel from "./components/RealmPanel";
import Profile from "./components/Profile";
import { getProfile, saveProfile } from "./api";
import { summary, read, legacy, avatars, level } from "./journal";
const MapView = lazy(() => import("./world/MapView"));

function Explorer({ account, exit }) {
  const guest = !account;
  const key = guest ? "journal:guest" : "journal:" + account._id;
  const [pending, setPending] = useState(() =>
    read(key, guest ? { completed: legacy() } : {}),
  );
  const [remote, setRemote] = useState(account || { username: "Guest" });
  const [status, setStatus] = useState("");
  const [retry, setRetry] = useState(0);
  const [intro, setIntro] = useState(true);
  const [initialQuest, setInitialQuest] = useState(null);
  const [panel, setPanel] = useState(null);
  const [list, setList] = useState(
    () =>
      localStorage.getItem("mapView") === "list" ||
      !document.createElement("canvas").getContext("webgl2"),
  );
  const user = {
    ...remote,
    ...pending,
    completed: [
      ...new Set([...(remote.completed || []), ...(pending.completed || [])]),
    ],
  };
  const stats = summary(user);
  const { resume, realms, xp } = stats;
  function update(changes) {
    const next = { ...pending, ...changes };
    if (changes.completed)
      next.completed = [
        ...new Set([...(pending.completed || []), ...changes.completed]),
      ];
    if (guest && changes.completed) {
      next.solvedAt = { ...pending.solvedAt };
      for (const id of changes.completed)
        next.solvedAt[id] ??= new Date().toISOString();
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setStatus("Storage full. Free space and retry.");
      return false;
    }
    setPending(next);
    return true;
  }
  useEffect(() => {
    if (guest || !Object.keys(pending).length) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await saveProfile(pending);
        if (cancelled) return;
        setRemote(result.user);
        localStorage.removeItem(key);
        setPending({});
        setStatus("");
      } catch (error) {
        if (!cancelled)
          setStatus(
            error.status === 401
              ? "Session expired. Sign in again via Profile."
              : error.status === 404
                ? "Saved locally. Check the backend version."
                : "Saved locally. Sync pending.",
          );
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [guest, key, pending, retry]);
  useEffect(() => {
    function escape(e) {
      if (e.key === "Escape") setPanel(null);
    }
    function online() {
      setRetry((n) => n + 1);
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("online", online);
    };
  }, []);
  function open(id, quest = null) {
    setInitialQuest(quest);
    setPanel(id);
    if (user.lastRealm !== id) update({ lastRealm: id });
  }
  if (panel === "profile")
    return (
      <main className="explorer">
        <Profile
          user={user}
          stats={stats}
          guest={guest}
          importKeys={
            guest
              ? []
              : [
                  ...new Set([
                    ...legacy(),
                    ...(read("journal:guest", {}).completed || []),
                  ]),
                ].filter((k) => !stats.completed.includes(k))
          }
          update={update}
          open={open}
          close={() => setPanel(null)}
          signOut={exit}
        />
      </main>
    );
  const selected = realms.find((r) => r.id === panel);
  return (
    <main className="explorer">
      {!list && (
        <Suspense fallback={<p className="map-fallback">Loading realms…</p>}>
          <MapView
            paused={!!panel || intro}
            realms={realms}
            open={open}
            selected={selected?.id}
          />
        </Suspense>
      )}
      {intro ? (
        <section className="entry">
          <h2>Explore DSA Beyond the List</h2>
          <p>Arrays • Trees • Graphs • Dynamic Programming</p>
          <button autoFocus onClick={() => setIntro(false)}>
            Enter the Realms
          </button>
        </section>
      ) : (
        <>
          <header className="explorer-header">
            <h1>
              L<span>3</span>PTARA
            </h1>
            <div>
              <button
                onClick={() => {
                  localStorage.setItem("mapView", list ? "3d" : "list");
                  setList(!list);
                }}
              >
                {list ? "3D map" : "List view"}
              </button>
              <button aria-label="Profile" onClick={() => setPanel("profile")}>
                {user.photo ? (
                  <img className="pfp" src={user.photo} alt="" />
                ) : (
                  avatars[user.avatar || 0]
                )}{" "}
                Lv. {level(xp)} · {xp} XP
              </button>
            </div>
          </header>
          {list && (
            <section className="atlas">
              <small>WORLD ATLAS</small>
              <h2>Choose a realm</h2>
              {realms.map((r) => (
                <button key={r.id} onClick={() => open(r.id)}>
                  <strong>{r.name}</strong> · {r.count}/{r.problems.length}
                  <p>{r.next?.title || "Complete"}</p>
                </button>
              ))}
            </section>
          )}
          <footer>
            {resume ? (
              <button className="resume" onClick={() => open(resume.id)}>
                <small>
                  {stats.completed.length || user.lastRealm
                    ? "CONTINUE QUEST"
                    : "FIRST QUEST"}{" "}
                  · {resume.name}
                </small>
                <strong>{resume.next.title} →</strong>
              </button>
            ) : (
              <button onClick={() => setPanel("profile")}>
                All realms complete · View journal
              </button>
            )}
          </footer>
          {panel && <div className="shade" onClick={() => setPanel(null)} />}
          {!panel && (
            <button
              className="sageLaunch glass"
              onClick={() => setPanel("sage")}
            >
              ✦ Ask Sage
            </button>
          )}
          {panel === "sage" && (
            <Sage
              stats={stats}
              guest={guest}
              open={open}
              close={() => setPanel(null)}
            />
          )}
          {selected && (
            <RealmPanel
              key={panel}
              initialQuest={initialQuest}
              realm={selected}
              stats={stats}
              update={update}
              guest={guest}
              onClose={() => setPanel(null)}
            />
          )}
          {status && (
            <button className="sync" onClick={() => setRetry((n) => n + 1)}>
              {status} Retry
            </button>
          )}
        </>
      )}
    </main>
  );
}

export default function App() {
  const [mode, setMode] = useState(() =>
    localStorage.getItem("token") ? "loading" : "login",
  );
  const [account, setAccount] = useState(null);
  function exit() {
    localStorage.removeItem("token");
    setAccount(null);
    setMode("login");
  }
  useEffect(() => {
    if (mode !== "loading") return;
    let active = true;
    getProfile()
      .then(({ user }) => {
        if (active) {
          setAccount(user);
          setMode("account");
        }
      })
      .catch((error) => {
        if (!active) return;
        if ([401, 404].includes(error.status)) exit();
        else setMode("error");
      });
    return () => {
      active = false;
    };
  }, [mode]);
  if (mode === "login")
    return (
      <Login
        onGuest={() => setMode("guest")}
        onLogin={() => setMode("loading")}
      />
    );
  if (mode === "loading" || mode === "error")
    return (
      <main className="explorer map-fallback">
        {mode === "loading" ? (
          "Opening journal…"
        ) : (
          <button onClick={() => setMode("loading")}>
            Couldn’t load profile · Retry
          </button>
        )}{" "}
        <button onClick={exit}>Back to login</button>
      </main>
    );
  return <Explorer account={account} exit={exit} />;
}
