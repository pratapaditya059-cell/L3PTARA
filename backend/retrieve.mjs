const lessons = [
  [
    "arrays|array",
    "An array stores values in order. Use the index to access a value directly. For [4, 7, 2], the value at index 1 is 7. Try tracing which earlier values you need as you scan.",
  ],
  [
    "tree|trees",
    "A tree connects each child to a parent. Start at the root and decide what information each child should return. For depth, take one plus the larger child height.",
  ],
  [
    "graph|graphs",
    "A graph has vertices and edges. Store neighbours in an adjacency list and mark visited nodes so cycles cannot send the search around forever.",
  ],
  [
    "bfs|breadth first|level order",
    "BFS explores one layer at a time. Start with a queue containing the source. Mark neighbours when you enqueue them. In an unweighted graph, the first visit gives the shortest distance in edges.",
  ],
  [
    "dfs|depth first|traversal",
    "DFS follows a branch until there’s nowhere new to go, then backtracks. Use recursion or a stack. In a graph, mark each node before exploring its neighbours.",
  ],
  [
    "two pointers|two pointer",
    "Track two positions. In a sorted array, if the endpoint sum is too small, the left value cannot work with any smaller right value. Advance the left pointer.",
  ],
  [
    "sliding window",
    "For a fixed window, add the incoming value and subtract the outgoing one. For [2, 5, 4] with width 2, the sum moves from 7 to 9.",
  ],
  [
    "binary search",
    "Keep the answer inside a shrinking search range. Check the midpoint and use a sorted order or monotone condition to rule out one side.",
  ],
  [
    "dynamic programming|dp|recurrence",
    "Define what each state means, set the smallest cases, then build larger answers from them. For stairs, the last move came from one or two steps below, so add those counts.",
  ],
  [
    "hash map|hashmap|hashing",
    "Store a value and its index for quick lookups. In Two Sum, look for the complement before inserting the current value so you cannot use one index twice.",
  ],
  [
    "dijkstra|shortest path",
    "With nonnegative weights, Dijkstra repeatedly takes the closest unsettled vertex and tries to improve its neighbours’ distances. For equal weights, BFS is enough.",
  ],
  [
    "prefix sum|prefix sums",
    "Let prefix[i] be the sum before index i. The inclusive sum from l through r is prefix[r+1] minus prefix[l].",
  ],
  [
    "union find|disjoint set",
    "Keep a parent for every element. Find follows parents to a root. Union connects two roots. Equal roots mean the elements are already connected.",
  ],
  [
    "topological sort|topological",
    "Count incoming prerequisites. Process nodes with zero remaining prerequisites, reducing the counts of their dependents. A cycle leaves some nodes blocked.",
  ],
  [
    "recursion|recursive",
    "Start with a base case. Make every recursive call solve a smaller problem, then combine the returned values. For a tree, an empty subtree has height zero.",
  ],
  [
    "knapsack",
    "Track which totals are reachable. With single-use items, update totals in descending order so the same item cannot contribute twice.",
  ],
  [
    "bst|binary search tree",
    "For every node in a BST, all values on the left are smaller and all on the right larger. Carry ancestor bounds when validating the tree.",
  ],
];
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bgraphs\b/g, "graph")
    .replace(/\btrees\b/g, "tree")
    .replace(/\barrays\b/g, "array")
    .trim();
}
export function retrieve(
  catalog,
  { question, completed, realm, mode, current },
) {
  const query = normalize(question);
  const solved = new Set(completed);
  const all = Object.entries(catalog).flatMap(([id, items]) =>
    items.map((q) => ({ ...q, key: id + "/" + q.id, realm: id })),
  );
  const focus = all.find((q) => q.key === current);
  const terms = new Set(
    query
      .split(" ")
      .filter(
        (w) =>
          w.length > 2 &&
          !/^(the|and|how|for|can|explain|teach|what|next|quest|more|practice|questions|help|with|give|solve|should|problem|please)$/.test(
            w,
          ),
      ),
  );
  const lesson = lessons
    .slice(3)
    .concat(lessons.slice(0, 3))
    .find(([keys]) =>
      keys
        .split("|")
        .some((key) => (" " + query + " ").includes(" " + key + " ")),
    );
  function score(q) {
    const tags = normalize(
      [q.title, ...q.concepts, q.difficulty, q.realm].join(" "),
    );
    let points = q.realm === realm ? 2 : 0;
    if (q.key === current) points += 1;
    for (const word of terms) if (tags.split(" ").includes(word)) points += 10;
    if (lesson && lesson[0].split("|").some((k) => tags.includes(k)))
      points += 20;
    if (query.includes(normalize(q.title))) points += 60;
    return points;
  }
  const ranked = all
    .filter((q) => !solved.has(q.key))
    .sort((a, b) => score(b) - score(a));
  const results =
    mode === "hint" && focus
      ? [focus]
      : ranked
          .filter(
            (q) => !ranked.length || score(ranked[0]) < 10 || score(q) >= 10,
          )
          .slice(0, 3);
  const note =
    mode === "recommend" && results.length
      ? "Try these unsolved quests in order. Open a card to see the problem and its hints."
      : mode === "hint" && focus
        ? focus.hints[0]
        : lesson?.[1] ||
          results[0]?.hints[0] ||
          "All quests complete. Revisit a favourite from your journal.";
  return { results, note };
}
