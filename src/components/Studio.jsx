import { useState } from "react";
import { review } from "../api";
const trials = {
  arrays: {
    task: "Rotate [1, 2, 3, 4] right once. Drag the tiles or tap two to swap.",
    answer: "4123",
    labels: "1234",
    reason:
      "The final element wraps to the front. Each other element shifts right once.",
  },
  trees: {
    task: "Tap the nodes in preorder, left before right.",
    labels: "ABCDEFG",
    answer: "ABDECFG",
    reason:
      "Visit the root, then the entire left subtree, then the right subtree.",
  },
  graphs: {
    task: "Start at A. Choose bridges to reach D with the lowest total weight.",
    answer: "ACBD",
    reason: "A → C → B → D costs 1 + 1 + 2 = 4. A → B → D costs 6.",
  },
  dp: {
    task: "Fill the missing path counts. Move only right or down. Each cell adds its top and left neighbours.",
    answer: "2336",
    reason: "The interior counts are 1+1, 1+2, 2+1 and 3+3.",
  },
};
const bridges = [
  ["A", "B", 4],
  ["A", "C", 1],
  ["C", "B", 1],
  ["B", "D", 2],
  ["C", "D", 6],
];
export function Trial({ id }) {
  const trial = trials[id];
  const initial = { arrays: "1234", graphs: "A", trees: "", dp: "____" }[id];
  const [value, setValue] = useState(initial),
    [checked, check] = useState(false),
    [selected, select] = useState(-1);
  function change(v) {
    setValue(v);
    check(false);
  }
  function swap(a, b) {
    if (a < 0) return;
    const v = value.split("");
    [v[a], v[b]] = [v[b], v[a]];
    change(v.join(""));
    select(-1);
  }
  const last = value.at(-1);
  return (
    <details className="trial">
      <summary>Practice puzzle</summary>
      <p>{trial.task}</p>
      {id === "arrays" && (
        <div>
          {[...value].map((v, i) => (
            <button
              key={v}
              draggable
              aria-pressed={selected === i}
              onDragStart={() => select(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => swap(selected, i)}
              onClick={() => (selected < 0 ? select(i) : swap(selected, i))}
            >
              {v}
            </button>
          ))}
        </div>
      )}
      {id === "trees" && (
        <>
          <div className="treeNodes">
            {["A", "BC", "DEFG"].map((row) => (
              <div key={row}>
                {[...row].map((v) => (
                  <button
                    key={v}
                    disabled={value.includes(v)}
                    onClick={() => change(value + v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p>{[...value].join(" → ")}</p>
        </>
      )}
      {id === "graphs" && (
        <>
          <p>
            {[...value].join(" → ")} · Cost{" "}
            {bridges.reduce(
              (n, [a, b, w]) => n + (value.includes(a + b) ? w : 0),
              0,
            )}
          </p>
          {bridges.map(([a, b, w]) => (
            <button
              key={a + b}
              disabled={last !== a}
              onClick={() => change(value + b)}
            >
              {a} → {b} · {w}
            </button>
          ))}
        </>
      )}
      {id === "dp" && (
        <div className="dpgrid">
          {[-1, -1, -1, -1, 0, 1, -1, 2, 3].map((i, k) =>
            i < 0 ? (
              <span
                key={k}
                className={
                  selected === k + 1 || selected === k + 3 ? "lit" : ""
                }
              >
                1
              </span>
            ) : (
              <input
                key={k}
                aria-label={"Cell " + (i + 1)}
                className={
                  selected === k + 1 || selected === k + 3 ? "lit" : ""
                }
                onFocus={() => select(k)}
                inputMode="numeric"
                maxLength={1}
                value={value[i].replace("_", "")}
                onChange={(e) =>
                  change(
                    value.slice(0, i) +
                      (e.target.value.replace(/\D/g, "") || "_") +
                      value.slice(i + 1),
                  )
                }
              />
            ),
          )}
        </div>
      )}
      <button onClick={() => check(true)}>Check answer</button>
      <button
        onClick={() => {
          change(initial);
          select(-1);
        }}
      >
        Reset
      </button>
      {checked && (
        <p role="status">
          {value === trial.answer ? "Correct! " : "Try again. "}
          {trial.reason}
        </p>
      )}
    </details>
  );
}
export function Coach({ problem }) {
  const [mode, setMode] = useState("approach"),
    [reply, setReply] = useState(""),
    [busy, setBusy] = useState(false);
  async function send(e) {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get("work").trim();
    if (!text) return;
    setBusy(true);
    try {
      setReply((await review(problem.realm, problem.id, mode, text)).hint);
    } catch (error) {
      setReply(
        error.status === 429
          ? "Please wait a few seconds before trying again."
          : "Sage is unavailable. Open the study hints above for this quest.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>Ask Sage for feedback</summary>
      <form onSubmit={send}>
        <select
          aria-label="Feedback type"
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setReply("");
          }}
        >
          <option value="approach">Check my approach</option>
          <option value="mistake">Explain my mistake</option>
        </select>
        <textarea
          name="work"
          required
          maxLength={2500}
          placeholder={
            mode === "approach"
              ? "How would you solve this?"
              : "Paste a snippet, failing input and expected output"
          }
        />
        <p>Your text goes to the configured AI provider.</p>
        <button disabled={busy}>{busy ? "Reviewing…" : "Send to Sage"}</button>
        <p className="sage-response" role="status">
          {reply}
        </p>
      </form>
    </details>
  );
}
