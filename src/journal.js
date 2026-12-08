import catalog from "../backend/quests.json";
export const names = {
  arrays: "Arrays",
  trees: "Trees",
  graphs: "Graphs",
  dp: "Dynamic Programming",
};
export const avatars = ["🦊", "🦉", "🐉", "🐺", "🐼", "🐸"];
export const titles = [
  [0, "DSA Novice"],
  [100, "Problem Explorer"],
  [250, "Realm Explorer"],
  [500, "Tree Sage"],
  [1000, "DSA Conqueror"],
];
export const rewards = { Easy: 25, Medium: 50, Hard: 100 };
export const quests = Object.entries(catalog).flatMap(([realm, items]) =>
  items.map((item) => ({ ...item, realm, key: realm + "/" + item.id })),
);
export const level = (xp) => Math.floor(xp / 100) + 1;
export const currentTitle = (xp) => titles.findLast(([min]) => xp >= min)[1];
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function legacy() {
  const old = read("l3ptaraProgress", {}).solved || {};
  return quests
    .filter(({ realm, id }) => {
      const ids = old[realm] ?? read(realm + "Solved", []);
      return Array.isArray(ids) && ids.includes(id);
    })
    .map((q) => q.key);
}
export function summary(user) {
  const completed = user.completed || [];
  const xp = quests.reduce(
    (total, q) =>
      total + (completed.includes(q.key) ? rewards[q.difficulty] : 0),
    0,
  );
  const realms = Object.entries(names).map(([id, name]) => {
    const problems = quests.filter((q) => q.realm === id);
    const remaining = problems.filter((q) => !completed.includes(q.key));
    const core = problems.filter((q) => q.stage < 5);
    const crest = core.every((q) => completed.includes(q.key));
    const dates = core.map((q) => user.solvedAt?.[q.key]);
    const earned =
      crest && dates.every(Boolean)
        ? new Date(
            Math.max(...dates.map((d) => Date.parse(d))),
          ).toLocaleDateString()
        : null;
    return {
      crest,
      earned,
      id,
      name,
      problems,
      next: remaining[0],
      count: problems.length - remaining.length,
    };
  });
  const resume =
    realms.find((r) => r.id === user.lastRealm && r.next) ||
    realms.find((r) => r.next);
  const achievements = [];
  if (completed.length) achievements.push("First Blood");
  if (realms.some((r) => r.crest)) achievements.push("First Realm Complete");
  if (realms.every((r) => r.count)) achievements.push("Four Realms Explored");
  if (!resume) achievements.push("All Realms Complete");
  return { xp, realms, resume, achievements, completed };
}
