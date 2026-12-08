import { useState, useRef, useEffect } from "react";
export default function Portrait({ update, photo }) {
  const [source, setSource] = useState(null),
    [error, setError] = useState("");
  const [crop, setCrop] = useState({ zoom: 1, x: 50, y: 50 });
  const canvas = useRef(null);
  useEffect(() => {
    if (!source) return;
    const size = Math.min(source.width, source.height) / crop.zoom;
    canvas.current
      .getContext("2d")
      .drawImage(
        source,
        ((source.width - size) * crop.x) / 100,
        ((source.height - size) * crop.y) / 100,
        size,
        size,
        0,
        0,
        256,
        256,
      );
  }, [source, crop]);
  useEffect(() => () => source?.close(), [source]);
  async function load(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 8000000
      )
        throw Error();
      const img = await createImageBitmap(file);
      setSource(img);
      setCrop({ zoom: 1, x: 50, y: 50 });
      setError("");
    } catch {
      setError("Choose a JPG, PNG or WebP under 8 MB.");
    }
  }
  function save() {
    const data = canvas.current.toDataURL("image/jpeg", 0.78);
    if (data.length > 80000) {
      setError("Try another crop or a smaller image.");
      return;
    }
    if (update({ photo: data })) setSource(null);
  }
  return (
    <div>
      <label>
        Profile photo
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={load}
        />
      </label>
      {source && (
        <>
          <canvas className="portrait" ref={canvas} width="256" height="256" />
          {["zoom", "x", "y"].map((k) => (
            <label key={k}>
              {{ zoom: "Zoom", x: "Horizontal", y: "Vertical" }[k]}
              <input
                type="range"
                min={k === "zoom" ? 1 : 0}
                max={k === "zoom" ? 4 : 100}
                step={k === "zoom" ? 0.05 : 1}
                value={crop[k]}
                onChange={(e) =>
                  setCrop({ ...crop, [k]: Number(e.target.value) })
                }
              />
            </label>
          ))}
          <button onClick={save}>Save photo</button>
          <button onClick={() => setSource(null)}>Cancel</button>
        </>
      )}
      {photo && (
        <button onClick={() => update({ photo: "" })}>Reset to avatar</button>
      )}
      <p role="status">{error}</p>
    </div>
  );
}
