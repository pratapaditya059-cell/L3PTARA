import { Vector3 } from "three";
export const realms = [
  { id: "trees", position: [-2.9, 0, 0], color: "#84d694" },
  { id: "arrays", position: [2.9, 0, 0], color: "#f6bb71" },
  { id: "graphs", position: [0, -0.3, 2.9], color: "#65d6ef" },
  { id: "dp", position: [0, 0.35, -2.9], color: "#c5a1ff" },
];

export const locations = Object.fromEntries(
  realms.map((r) => [r.id, new Vector3(...r.position)]),
);
