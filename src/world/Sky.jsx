import { useRef, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture } from "three";
function lunarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#d4d5da";
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 574;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 6800; i++) {
    const x = rand() * 1024,
      y = rand() * 512,
      r = i < 100 ? rand() * 57 : rand() ** 5 * 11 + 0.3;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#43486266");
    g.addColorStop(0.7, "#69687f55");
    g.addColorStop(0.83, i < 100 ? "#69687f33" : "#ffffff99");
    g.addColorStop(1, "#74748000");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return new CanvasTexture(canvas);
}
const stars = new Float32Array(6500 * 3);
for (let i = 0; i < 6500; i++) {
  const y = 1 - (2 * i) / 6500,
    r = Math.sqrt(1 - y * y),
    a = i * 2.399963;
  stars.set([45 * r * Math.cos(a), 45 * y, 45 * r * Math.sin(a)], 3 * i);
}
export default function Sky({ paused }) {
  const shader = useRef(),
    moon = useRef(),
    time = useRef(0);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const texture = useMemo(() => lunarTexture(), []);
  const uniforms = useMemo(() => ({ t: { value: 0 } }), []);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => {
    if (paused || reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) invalidate();
    }, 1000 / 24);
    return () => clearInterval(timer);
  }, [paused, invalidate, reduced]);
  useFrame((_, dt) => {
    if (!paused && !reduced) time.current += Math.min(dt, 0.1);
    const a = 3.1 + time.current * 0.144;
    moon.current.position.set(
      5.45 * Math.cos(a),
      1.55 + 0.55 * Math.sin(a),
      5.45 * Math.sin(a),
    );
    moon.current.rotation.y = a * 0.6;
    shader.current.uniforms.t.value = time.current;
  });
  return (
    <>
      <color attach="background" args={["#010106"]} />
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <shaderMaterial
          ref={shader}
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={`
 uniform float t; varying float light;
 void main(){
 float f=fract(sin(dot(position.xy,vec2(18.31,43.17)))*534.8);
 light=.45+.35*sin(t*(.8+f*2.)+position.z)+.19*f;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=1.25+3.0*pow(f,6.);
 }`}
          fragmentShader={`varying float light;
 void main(){gl_FragColor=vec4(.86,.91,1.,light*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));}`}
        />
      </points>
      <mesh ref={moon}>
        <sphereGeometry args={[0.42, 48, 32]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.018}
          emissive="#262837"
        />
      </mesh>
    </>
  );
}
