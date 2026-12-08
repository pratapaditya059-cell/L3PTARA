import { useState } from "react";
import { askSage } from "../api";
import { names, quests } from "../journal";
import catalog from "../../backend/quests.json";
import { retrieve } from "../../backend/retrieve.mjs";

export default function Sage({ stats, guest, open, close }) {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(null);
  const [busy, setBusy] = useState(false);
  const focus = stats.resume?.next;
  async function ask(mode, text) {
    if (busy || !text.trim()) return;
    const body = {
      question: text.trim(),
      mode,
      completed: stats.completed,
      realm: focus?.realm || "arrays",
      current: focus?.key,
    };
    const local = retrieve(catalog, body);
    const fallback = {
      answer: local.note,
      keys: local.results.map((q) => q.key),
      source: guest ? "Study guide · Guest" : "Study guide · AI unavailable",
    };
    setBusy(true);
    setQuestion("");
    try {
      const result = guest
        ? fallback
        : { ...(await askSage(body)), source: "AI Sage" };
      setResponse({ ...result, text, mode });
    } catch (error) {
      setResponse({
        ...fallback,
        text,
        mode,
        source:
          error.status === 429 ? "Study guide · AI busy" : fallback.source,
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="sageBox glass" aria-label="Ask Sage">
      <header>
        <h2>✦ Ask Sage</h2>
        <button onClick={close} aria-label="Close Sage">
          ✕
        </button>
      </header>
      <div className="sageBody" key={response?.text}>
        {focus ? (
          <p>
            Working on <b>{focus.title}</b>? I can help you get started or find
            more practice.
          </p>
        ) : (
          <p>All 80 quests complete. What would you like to review?</p>
        )}
        <div className="suggestions">
          <button
            disabled={busy}
            onClick={() => ask("recommend", "What should I solve next?")}
          >
            Suggest quests
          </button>
          <button
            disabled={busy}
            onClick={() =>
              ask("teach", "Explain " + (focus?.concepts[0] || "BFS"))
            }
          >
            Teach me {focus?.concepts[0] || "BFS"}
          </button>
          {focus && (
            <button
              disabled={busy}
              onClick={() => ask("hint", "Hint for " + focus.title)}
            >
              Give me a hint
            </button>
          )}
        </div>
        <div role="status">
          {busy ? (
            <p>Checking the quest library…</p>
          ) : (
            response && (
              <>
                <p className="asked">{response.text}</p>
                <small>{response.source}</small>
                <p className="sage-response">{response.answer}</p>
                {response.keys
                  .map((key) => quests.find((q) => q.key === key))
                  .filter(Boolean)
                  .map((q) => (
                    <button
                      className="pick"
                      key={q.key}
                      onClick={() => open(q.realm, q)}
                    >
                      <b>{q.title} →</b>
                      <span>
                        {names[q.realm]} · {q.difficulty} · {q.concepts[0]}
                      </span>
                      {response.mode === "recommend" && (
                        <span>{q.why || q.hints[0]}</span>
                      )}
                    </button>
                  ))}
              </>
            )
          )}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(
            /hint|stuck/i.test(question)
              ? "hint"
              : /suggest|next|practice|more/i.test(question)
                ? "recommend"
                : "teach",
            question,
          );
        }}
      >
        <input
          aria-label="Question for Sage"
          placeholder="Ask about a topic or quest…"
          maxLength={1000}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button disabled={busy || !question.trim()}>Ask</button>
      </form>
      <span>
        {guest
          ? "Local study guide · Sign in for AI responses"
          : "Questions go to the configured AI provider."}
      </span>
    </aside>
  );
}
