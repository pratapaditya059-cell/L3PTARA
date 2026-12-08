import {
  BoxGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  Color,
  Vector3,
  Float32BufferAttribute,
  BufferGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function landscape(id, count) {
  let seed = 317;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const parts = [];
  function add(shape, color, x, y, z, scale = [1, 1, 1], angle = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.deleteAttribute("uv");
    g.scale(...scale)
      .rotateY(angle)
      .translate(x, y, z);
    const c = new Color(color);
    const shades = [];
    for (let i = 0; i < g.attributes.position.count; i++)
      shades.push(c.r, c.g, c.b);
    g.setAttribute("color", new Float32BufferAttribute(shades, 3));
    parts.push(g);
  }
  function stone(x, y, z, w, h, c) {
    const geo = new IcosahedronGeometry(1, 1);
    const points = geo.attributes.position;
    const phase = x * 12 + z * 7;
    for (let i = 0; i < points.count; i++) {
      const a = points.getX(i),
        b = points.getY(i),
        d = points.getZ(i);
      const scale = 1 + 0.14 * Math.sin(phase + a * 8 + b * 5 + d * 3);
      points.setXYZ(i, a * scale, b * scale, d * scale);
    }
    geo.computeVertexNormals();
    add(geo, c, x, y, z, [w, h, w * 0.9], random() * 6);
  }
  function pillar(x, z, y, a, b, h, c, n = 16) {
    add(new CylinderGeometry(a, b, h, n), c, x, y, z);
  }
  function beam(a, b, width, c) {
    const start = new Vector3(...a),
      end = new Vector3(...b),
      mid = start.clone().lerp(end, 0.5);
    const shape = new CylinderGeometry(width, width, start.distanceTo(end), 8);

    shape.rotateX(Math.PI / 2);
    shape.lookAt(end.sub(start));
    add(shape, c, ...mid.toArray());
  }
  const grass = {
    trees: "#508347",
    arrays: "#997340",
    graphs: "#356579",
    dp: "#706884",
  }[id];
  pillar(0, 0, -0.12, 1.04, 1, 0.24, grass, 40);
  for (let i = 0; i < 43; i++) {
    const angle = i * 2.4,
      r = 0.86 * Math.sqrt(i / 43),
      h = 0.5 + random() * 0.39 + 0.52 * (1 - r);
    stone(
      Math.sin(angle) * r,
      -h * 0.94,
      Math.cos(angle) * r,
      0.23 + random() * 0.15,
      h * 0.91,
      ["#514e55", "#353646", "#484653", "#726253"][i % 4],
    );
  }
  for (let i = 0; i < 56; i++) {
    const t = i * 2.4,
      r = 0.83 + random() * 0.22;
    stone(
      Math.sin(t) * r,
      -0.035,
      Math.cos(t) * r,
      0.055 + random() * 0.12,
      0.06 + random() * 0.1,
      i % 3 ? grass : "#85817c",
    );
  }
  function pine(x, z, h) {
    pillar(x, z, h * 0.32, 0.025, 0.055, h * 0.65, "#684334", 8);
    for (let j = 0; j < 7; j++) {
      const radius = (0.23 - j * 0.026) * h;
      pillar(
        x,
        z,
        (0.35 + j * 0.086) * h,
        0.012,
        radius,
        0.32 * h,
        ["#16483a", "#20634b", "#32855e", "#55a071"][Math.floor(j / 2)],
        11,
      );
      for (let k = 0; k < 5; k++) {
        const a = k * 1.257 + j * 1.8;
        stone(
          x + Math.sin(a) * radius * 0.65,
          (0.255 + j * 0.086) * h,
          z + Math.cos(a) * radius * 0.65,
          radius * 0.32,
          0.095 * h,
          j < 3 ? "#206048" : "#3d9062",
        );
      }
    }
  }
  if (id === "trees") {
    for (let i = 0; i < 9 + Math.floor(count / 2); i++) {
      const t = i * 2.4,
        r = 0.82 * Math.sqrt(i / (9 + Math.floor(count / 2)));
      pine(Math.sin(t) * r, Math.cos(t) * r, 1.4 - r * 0.74 + random() * 0.19);
    }
  }
  if (id === "arrays") {
    const heights = [0.5, 0.82, 0.62, 0.38, 0.64, 0.43];
    heights.forEach((h, i) => {
      const x = ((i % 3) - 1) * 0.49,
        z = i < 3 ? -0.31 : 0.31;
      add(new BoxGeometry(0.39, h, 0.42), "#d39e65", x, h / 2, z);
      for (let j = 0; j < 4; j++) {
        add(
          new BoxGeometry(0.44 - j * 0.052, 0.075, 0.49 - j * 0.057),
          j % 2 ? "#893d2a" : "#aa5135",
          x,
          h + 0.035 + j * 0.068,
          z,
        );
      }
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < Math.floor(h / 0.2); k++) {
          add(
            new BoxGeometry(0.076, 0.105, 0.018),
            i < count ? "#fff1a3" : "#523a30",
            x - 0.09 + j * 0.18,
            0.13 + k * 0.19,
            z + 0.215,
          );
        }
      add(
        new BoxGeometry(0.08, 0.22, 0.08),
        "#714439",
        x + 0.13,
        h + 0.23,
        z - 0.08,
      );
    });
  }
  if (id === "graphs") {
    const towers = [
      [-0.63, 0.6, -0.42],
      [0.47, 0.84, -0.54],
      [0.65, 0.46, 0.39],
      [-0.4, 0.56, 0.62],
      [0, 1.18, 0],
    ];
    towers.forEach(([x, h, z], i) => {
      pillar(x, z, h / 2, 0.105, 0.17, h, "#506a84");
      for (let j = 0; j < 4; j++)
        pillar(
          x,
          z,
          (h * j) / 4,
          0.155 - j * 0.01,
          0.16 - j * 0.01,
          0.045,
          "#9fbed0",
        );
      pillar(x, z, h, 0.17, 0.145, 0.09, "#a5bdd4");
      add(new SphereGeometry(0.107, 18, 12), "#9cffff", x, h + 0.14, z);
      const other = towers[(i + 1) % 4];
      if (i < 4) {
        const [a, b, c] = other;
        for (let j = 0; j < 12; j++) {
          const point = (t) => [
            x + (a - x) * t,
            h + (b - h) * t - 0.14 * Math.sin(t * Math.PI),
            z + (c - z) * t,
          ];
          beam(
            point(j / 12),
            point((j + 1) / 12),
            0.035,
            i < count ? "#8cffff" : "#608aa4",
          );
        }
        beam([x, h + 0.14, z], [0, 1.32, 0], 0.012, "#b9faff");
      }
    });
  }
  if (id === "dp") {
    for (const [x, z, h, r] of [
      [-0.42, -0.18, 1.09, 0.55],
      [0.42, -0.21, 1.24, 0.54],
      [0, 0.03, 1.65, 0.64],
      [-0.45, 0.34, 0.67, 0.36],
      [0.53, 0.34, 0.75, 0.38],
    ]) {
      const vertices = [],
        colors = [],
        rows = [];
      for (let j = 0; j <= 15; j++) {
        const row = [],
          t = j / 15;
        for (let k = 0; k < 32; k++) {
          const a = (k * Math.PI) / 16,
            s = r * (1 - t) * (0.9 + 0.16 * Math.sin(7 * a) + random() * 0.23);
          row.push([
            x + Math.sin(a) * s + 0.09 * t,
            h * t,
            z + Math.cos(a) * s,
          ]);
        }
        rows.push(row);
      }
      for (let j = 0; j < 15; j++)
        for (let k = 0; k < 32; k++) {
          const n = (k + 1) % 32;
          const color = new Color(
            j > 9 + random() * 3 ? "#f1f6ff" : j > 6 ? "#928ba6" : "#625979",
          );
          for (const v of [
            rows[j][k],
            rows[j][n],
            rows[j + 1][k],
            rows[j + 1][k],
            rows[j][n],
            rows[j + 1][n],
          ]) {
            vertices.push(...v);
            colors.push(...color.toArray());
          }
        }
      const geo = new BufferGeometry();
      geo.setAttribute("position", new Float32BufferAttribute(vertices, 3));
      geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      parts.push(geo);
    }
    for (let i = 0; i < 12; i++)
      add(
        new BoxGeometry(0.18, 0.065, 0.1),
        i < count ? "#ffe593" : "#c9b9d1",
        Math.sin(i * 0.4) * 0.13,
        0.04 + i * 0.053,
        0.94 - i * 0.048,
      );
  }
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / 10;
    add(
      new SphereGeometry(0.036, 8, 6),
      "#fff19a",
      Math.sin(a) * 1.045,
      0.13,
      Math.cos(a) * 1.045,
    );
  }
  return mergeGeometries(parts);
}
