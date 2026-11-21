'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { usePreferences } from './ThemeProvider';

/* Concept smart-lock, driven by scroll.
   Model units are mm (the GLB was exported that way); the root group is scaled by 0.01.
   Each part moves by EXPLODE[name] * eased progress, so assembled and exploded views
   come from the same file. Keep this table in sync with PARTS in lock_concept.py. */
const MODEL_URL = '/models/lock_assembled.glb';
const POSTER_URL = '/models/lock-poster.png';

const EXPLODE: Record<string, [number, number, number]> = {
  backplate: [0, 0, 0],
  pcb: [0, 0, 4],
  esp32_s3: [0, 0, 4],
  solenoid_coil: [0, 0, 12],
  solenoid_caps: [0, 0, 12],
  bolt: [18, 0, 12],
  housing: [0, 0, 40],
  face_plate: [0, 0, 62],
  status_ring: [0, 0, 62],
  approver_1: [0, 0, 62],
  approver_2: [0, 0, 62],
  ble_window: [0, 0, 62]
};

/* Parts whose glow is switched on during the story: [part, from, to] progress range. */
const GLOWS: Array<[string, number, number]> = [
  ['approver_1', 0.14, 0.28],
  ['approver_2', 0.3, 0.44],
  ['status_ring', 0.46, 0.6]
];

const STAGES = [
  { at: 0, kicker: '01 · Sealed', title: 'One lock, two people.', body: 'The lock stays shut until two separate people have authorized it.' },
  { at: 0.2, kicker: '02 · Two approvals', title: 'Both approvers must agree.', body: 'Each approval has its own indicator. One alone is never enough to unlock.' },
  { at: 0.48, kicker: '03 · Bolt and actuator', title: 'Then the bolt moves.', body: 'In this concept a solenoid draws the bolt back only after the second approval lands.' },
  { at: 0.76, kicker: '04 · Controller', title: 'An ESP32-S3 holds the logic.', body: 'It talks to phones over BLE and to the server over MQTT.' }
];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Part = { obj: Object3D; base: Vector3; vec: Vector3; mats: MeshStandardMaterial[] };

export default function LockScroll() {
  const { reduced } = usePreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedRef = useRef(reduced);
  const manualRef = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState(0);
  const [exploded, setExploded] = useState(false);

  useEffect(() => {
    reducedRef.current = reduced;
    kickRef.current();
  }, [reduced]);

  useEffect(() => {
    manualRef.current = exploded ? 1 : 0;
    kickRef.current();
  }, [exploded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    const section = sectionRef.current;
    if (!canvas || !stageEl || !section) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(new Color('#0D1412'), 0);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.28;

    const camera = new PerspectiveCamera(30, 1, 0.05, 20);
    scene.add(new HemisphereLight('#6f8d82', '#0d1412', 0.35));
    const key = new DirectionalLight('#fff0dc', 2.6);
    key.position.set(2.2, 3, 3);
    scene.add(key);
    const rim = new PointLight('#AA493C', 7, 7, 1.6);
    rim.position.set(-2, 0.9, -1.6);
    scene.add(rim);
    const cool = new PointLight('#7FB6A2', 2.2, 6, 1.8);
    cool.position.set(2.1, -0.5, 1.4);
    scene.add(cool);

    const parts: Part[] = [];
    let disposed = false;
    let raf = 0;
    let visible = true;
    let current = -1;
    let target = 0;
    let lastStage = 0;
    const lookAt = new Vector3();

    const resize = () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      kick();
    };

    const readTarget = () => {
      if (reducedRef.current) return manualRef.current;
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      return total > 0 ? clamp(-rect.top / total) : 0;
    };

    const draw = (p: number) => {
      const e = ease(p);
      for (const part of parts) part.obj.position.copy(part.base).addScaledVector(part.vec, e);
      for (const [name, a, b] of GLOWS) {
        const part = parts.find((x) => x.obj.name === name);
        if (!part) continue;
        const on = smooth(a, b, p);
        for (const m of part.mats) m.emissiveIntensity = lerp(0.08, 2.6, on);
      }
      const reducedNow = reducedRef.current;
      const az = reducedNow ? -0.55 : lerp(0.52, -0.82, ease(p));
      const el = reducedNow ? 0.24 : lerp(0.16, 0.32, ease(p));
      const aspect = camera.aspect || 1;
      const fit = Math.max(1, 1.15 / aspect);
      const dist = lerp(2.15, 3.15, e) * fit;
      lookAt.set(0, 0.02, lerp(0.2, 0.5, e));
      camera.position.set(
        lookAt.x + dist * Math.sin(az) * Math.cos(el),
        lookAt.y + dist * Math.sin(el),
        lookAt.z + dist * Math.cos(az) * Math.cos(el)
      );
      camera.lookAt(lookAt);
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      stageEl.style.setProperty('--p', p.toFixed(4));
      let s = 0;
      STAGES.forEach((st, i) => { if (p >= st.at) s = i; });
      if (s !== lastStage) { lastStage = s; setStage(s); }
    };

    const tick = () => {
      raf = 0;
      if (disposed || parts.length === 0) return;
      target = readTarget();
      if (current < 0 || reducedRef.current) current = target;
      else current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.0006) current = target;
      draw(current);
      if (current !== target) raf = requestAnimationFrame(tick);
    };
    function kick() {
      if (disposed || !visible || raf) return;
      raf = requestAnimationFrame(tick);
    }
    kickRef.current = kick;

    const onScroll = () => kick();
    window.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); }, { rootMargin: '200px 0px' });
    io.observe(section);

    new GLTFLoader().loadAsync(MODEL_URL).then((gltf) => {
      if (disposed) return;
      const root = gltf.scene;
      root.scale.setScalar(0.01);
      scene.add(root);
      const seen = new Set<string>();
      root.traverse((obj) => {
        const vec = EXPLODE[obj.name];
        if (!vec || seen.has(obj.name)) return;
        seen.add(obj.name);
        const mats: MeshStandardMaterial[] = [];
        obj.traverse((child) => {
          const mesh = child as Mesh;
          if (mesh.isMesh && (mesh.material as MeshStandardMaterial).isMeshStandardMaterial) mats.push(mesh.material as MeshStandardMaterial);
        });
        parts.push({ obj, base: obj.position.clone(), vec: new Vector3(vec[0], vec[1], vec[2]), mats });
      });
      resize();
      current = -1;
      kick();
      setReady(true);
    }).catch(() => { if (!disposed) setFailed(true); });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      io.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mat = mesh.material;
          (Array.isArray(mat) ? mat : [mat]).forEach((m) => m.dispose());
        }
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss(); // skip on dev double-mount: a lost context cannot be reused
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`lock-scroll${reduced ? ' lock-static' : ''}`}
      aria-label="Concept illustration of the dual-authorization smart lock, opening into an exploded view"
    >
      <div className="lock-stage" ref={stageRef}>
        {failed ? (
          <img className="lock-fallback" src={POSTER_URL} alt="Concept illustration of the dual-authorization smart lock" width={1300} height={900} />
        ) : (
          <canvas ref={canvasRef} className={`lock-canvas${ready ? ' ready' : ''}`} aria-hidden="true" />
        )}
        {!ready && !failed && <p className="lock-loading" role="status">Loading model…</p>}
        <ol className="lock-copy">
          {STAGES.map((s, i) => (
            <li key={s.kicker} className={i === stage ? 'is-active' : ''}>
              <span className="lock-kicker">{s.kicker}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="lock-meter" aria-hidden="true"><i /></div>
        <p className="lock-label">Concept illustration · not the final hardware</p>
        {reduced && !failed && (
          <button type="button" className="button button-outline lock-toggle" aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
            {exploded ? 'Assemble' : 'Explode'}
          </button>
        )}
      </div>
    </section>
  );
}
