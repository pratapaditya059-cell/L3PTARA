import { Trial, Coach } from "./Studio";
import { useState } from "react";
import { level, currentTitle, titles, rewards } from "../journal";
import { requestSageHint } from "../api";
import "./RealmPanel.css";

function SageHint({ realm, problem, guest }) {
  const [hints, setHints] = useState([]);
  const [loading, setLoading] = useState(false);
  async function ask() {
    if (loading) return;
    setLoading(true);
    const step = hints.length + 1;
    let answer;
    try {
      if (!guest)
        answer = (await requestSageHint(realm, problem.id, step)).hint;
    } catch {
      /* A local hint is available even when the provider is offline. */
    }
    const fallback = problem.hints[step - 1];
    setHints((previous) => [
      ...previous,
      { source: answer ? "AI Sage" : "Study hint", text: answer || fallback },
    ]);
    setLoading(false);
  }
  return (
    <div className="sage-hint" aria-live="polite">
      {hints.map((h, i) => (
        <p className="sage-response" key={i}>
          <strong>
            {h.source} · {i + 1}
          </strong>
          <br />
          {h.text}
        </p>
      ))}
      {hints.length < 2 && (
        <button disabled={loading} onClick={ask}>
          {loading
            ? "Thinking…"
            : hints.length
              ? "Stronger hint"
              : guest
                ? "Get a hint"
                : "Ask AI Sage"}
        </button>
      )}
    </div>
  );
}

export default function RealmPanel({
  initialQuest,
  realm,
  stats,
  update,
  guest,
  onClose,
}) {
  const { name: title, problems, count: completed } = realm;
  const [chosen, choose] = useState(initialQuest);
  const next = chosen || realm.next;
  const { xp, completed: solved, achievements } = stats;
  const [showPath, setShowPath] = useState(true);
  const [reward, setReward] = useState(null);
  const upcomingTitle = titles.find(([threshold]) => xp < threshold);
  const stages = Object.groupBy(problems, (p) => p.stage);
  function markSolved(problem) {
    if (solved.includes(problem.key)) return;
    const earned = rewards[problem.difficulty];
    const total = xp + earned;
    if (!update({ completed: [problem.key], lastRealm: realm.id })) return;
    choose(null);
    setReward({
      earned,
      xp: total,
      firstBlood: !achievements.length,
      levelUp: level(total) > level(xp),
      title:
        currentTitle(total) !== currentTitle(xp) ? currentTitle(total) : null,
    });
    document.querySelector(".realm-panel")?.scrollTo(0, 0);
  }
  return (
    <aside className="realm-panel" aria-label={title}>
      <button className="close-btn" onClick={onClose} aria-label="Close realm">
        ✕
      </button>
      <h2>{title}</h2>
      <p className="realm-subtitle">
        {currentTitle(xp)} · Level {level(xp)} · {xp} XP
      </p>
      {upcomingTitle && (
        <p>
          {upcomingTitle[0] - xp} XP to {upcomingTitle[1]}
        </p>
      )}
      <progress
        value={completed}
        max={problems.length}
        aria-label="Realm progress"
      />
      <p>
        {completed} of {problems.length} quests completed
      </p>

      <Trial id={realm.id} />
      {reward && (
        <section className="quest-reward" aria-label="Quest rewards">
          <strong>Quest complete · +{reward.earned} XP</strong>
          <p>
            {reward.xp} total XP
            {reward.levelUp && ` · Level ${level(reward.xp)} unlocked`}
          </p>
          {reward.title && <p>Title unlocked · {reward.title}</p>}
          {reward.firstBlood && <p>Achievement unlocked · First Blood</p>}
          <button onClick={() => setReward(null)}>Continue journey</button>
        </section>
      )}
      {next ? (
        <section className="recommendation-card">
          <p className="card-label">
            {next.stage === 4
              ? "Boss quest"
              : next.stage === 5
                ? "Optional challenge"
                : "Core quest"}{" "}
            · {next.difficulty} · {next.concepts.join(" / ")}
          </p>
          <h3>{next.title}</h3>

          <div className="quest-actions">
            <a href={next.leetcode} target="_blank" rel="noreferrer">
              Open on LeetCode ↗
            </a>
            {!solved.includes(next.key) && (
              <button onClick={() => markSolved(next)}>I’ve solved it</button>
            )}
          </div>
          <SageHint
            key={next.id}
            realm={realm.id}
            guest={guest}
            problem={next}
          />
          {!guest && <Coach key={next.key} problem={next} />}
        </section>
      ) : (
        <p className="card-label">Realm complete!</p>
      )}
      <button
        className="path-toggle"
        onClick={() => setShowPath(!showPath)}
        aria-expanded={showPath}
      >
        {showPath ? "Hide learning path" : "Explore learning path"}
      </button>
      {showPath &&
        Object.entries(stages).map(([stage, stageProblems]) => (
          <section className="quest-stage" key={stage}>
            <h3>
              {stage === "4"
                ? "Boss quest"
                : stage === "5"
                  ? "Optional challenges"
                  : "Stage " + stage}
            </h3>
            <ul>
              {stageProblems.map((problem) => (
                <li key={problem.id}>
                  <button
                    onClick={() => {
                      choose(problem);
                      document
                        .querySelector(".recommendation-card")
                        ?.scrollIntoView();
                    }}
                  >
                    {problem.title}
                  </button>
                  {solved.includes(problem.key) ? (
                    <span>✓ Solved</span>
                  ) : (
                    <button onClick={() => markSolved(problem)}>
                      I’ve solved it
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
    </aside>
  );
}
