'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { usePreferences } from './ThemeProvider';
import { cyc, openness, sweep } from '@/lib/explodeMath';

/* ESP32 bi-colour LED board: layers lift off the PCB one after another as the page scrolls.
   Model units are mm (root scaled by 0.01). Layer names come from the GLB (g_<layer>__n):
   build_esp.py groups the KiCad parts; the DevKit and the LED glow cores are stand-ins. */
const MODEL_URL = '/models/esp32_bicolor_led.web.glb';

type Lift = { lift: number; a: number; b: number };
const LAYERS: Record<string, Lift> = {
  pcb: { lift: 0, a: 0, b: 1 },
  lid: { lift: 110, a: 0, b: 0.21 },
  base: { lift: -26, a: 0.16, b: 0.58 },
  passives: { lift: 14, a: 0.19, b: 0.51 },
  power: { lift: 26, a: 0.26, b: 0.6 },
  sockets: { lift: 36, a: 0.33, b: 0.67 },
  leds: { lift: 48, a: 0.41, b: 0.78 },
  devkit: { lift: 70, a: 0.53, b: 1 }
};

const STAGES = [
  { at: 0, kicker: '01 · Enclosed', title: 'A board in a box.', body: 'A concept enclosure: a base tray, and a lid with light pipes for the six LEDs. Cut-outs line up with the power terminal, UART and USB.' },
  { at: 0.12, kicker: '02 · Open it up', title: 'The lid lifts off.', body: 'Under it sits a through-hole KiCad design: an ESP32 DevKit V1 driving six bi-colour LEDs.' },
  { at: 0.28, kicker: '03 · Power', title: '12 V in, 5 V out.', body: 'A screw terminal takes 12 V and a 7805 regulator steps it down to feed the DevKit.' },
  { at: 0.42, kicker: '04 · Pluggable brain', title: 'The DevKit plugs in.', body: 'It sits on female headers, so it can be swapped without desoldering. Shown here as a stand-in model.' },
  { at: 0.6, kicker: '05 · Fit together', title: 'Everything drops back in.', body: 'The DevKit, LEDs, power parts and tray seat onto the board in reverse order, and the lid closes over them.' },
  { at: 0.86, kicker: '06 · Signal out', title: 'Six LEDs and a UART link.', body: 'UART0 leaves through a JST connector that also carries 12 V, so a slave board can be powered from it.' }
];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Piece = { mesh: Mesh; baseY: number; layer: Lift; core: number };

export default function BoardScroll() {
  const { reduced } = usePreferences();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedRef = useRef(reduced);
  const manualRef = useRef(0);
  const pointerRef = useRef(0);
  const kickRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState(0);
  const [exploded, setExploded] = useState(false);

  useEffect(() => { reducedRef.current = reduced; kickRef.current(); }, [reduced]);
  useEffect(() => { manualRef.current = exploded ? 0.5 : 0; kickRef.current(); }, [exploded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageRef.current;
    const section = sectionRef.current;
    if (!canvas || !stageEl || !section) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene = new Scene();
    // linear value chosen so that, after ACES tone mapping, the canvas matches the page's #0D1412 exactly
    scene.background = new Color().setRGB(0.0138, 0.0195, 0.0179);
    const pmrem = new PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.3;

    const camera = new PerspectiveCamera(30, 1, 0.05, 30);
    scene.add(new HemisphereLight('#6f8d82', '#0d1412', 0.4));
    const key = new DirectionalLight('#fff0dc', 2.4);
    key.position.set(1.6, 3, 2.2);
    scene.add(key);
    const rim = new PointLight('#AA493C', 6, 8, 1.6);
    rim.position.set(-1.8, 0.9, -1.4);
    scene.add(rim);
    const cool = new PointLight('#7FB6A2', 2, 7, 1.8);
    cool.position.set(1.8, 0.2, 1.6);
    scene.add(cool);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.55, 0.7, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const pieces: Piece[] = [];
    let disposed = false;
    let raf = 0;
    let visible = true;
    let current = -1;
    let lastStage = 0;
    const lookAt = new Vector3();

    const resize = () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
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
      for (const piece of pieces) {
        const t = cyc(p, piece.layer.a, piece.layer.b);
        piece.mesh.position.y = piece.baseY + piece.layer.lift * t;
        if (piece.core >= 0) {
          const m = piece.mesh.material as MeshStandardMaterial;
          const on = smooth(0.84, 0.92, p);
          const wave = Math.pow(Math.max(0, Math.cos((p - 0.9) * 46 - piece.core * 0.9)), 4);
          m.emissiveIntensity = 0.08 + on * (0.3 + 3.4 * wave);
        }
      }
      const e = openness(p);
      const still = reducedRef.current;
      const az = still ? -0.6 : sweep(p, 0.62, -0.78, 0.3) + pointerRef.current * 0.09;
      const el = still ? 0.34 : lerp(0.5, 0.16, e);
      const aspect = camera.aspect || 1;
      const fit = Math.max(1, 1.2 / aspect);
      const dist = lerp(2.2, 4.4, e) * fit;
      lookAt.set(0.0, lerp(0.02, 0.42, e), 0);
      camera.position.set(
        lookAt.x + dist * Math.sin(az) * Math.cos(el),
        lookAt.y + dist * Math.sin(el),
        lookAt.z + dist * Math.cos(az) * Math.cos(el)
      );
      camera.lookAt(lookAt);
      composer.render();
      stageEl.style.setProperty('--p', p.toFixed(4));
      let s = 0;
      STAGES.forEach((st, i) => { if (p >= st.at) s = i; });
      if (s !== lastStage) { lastStage = s; setStage(s); }
    };

    const tick = () => {
      raf = 0;
      if (disposed || pieces.length === 0) return;
      const target = readTarget();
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
    const onPointer = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return;
      pointerRef.current = (ev.clientX / window.innerWidth - 0.5) * 2;
      kick();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); }, { rootMargin: '200px 0px' });
    io.observe(section);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.loadAsync(MODEL_URL).then((gltf) => {
      if (disposed) return;
      const root = gltf.scene;
      root.scale.setScalar(0.01);
      root.position.y = -0.05;
      scene.add(root);
      root.traverse((obj) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh) return;
        const m = /^g_([a-z]+)__(core)?(\d+)?/.exec(mesh.name);
        const layer = m ? LAYERS[m[1]] : undefined;
        if (!layer) return;
        const core = m && m[2] ? Number(m[3]) : -1;
        if (core >= 0) mesh.material = (mesh.material as MeshStandardMaterial).clone();
        pieces.push({ mesh, baseY: mesh.position.y, layer, core });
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
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      io.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mat = mesh.material;
          (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
        }
      });
      composer.dispose();
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss(); // skip on dev double-mount: a lost context cannot be reused
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`lock-scroll board-scroll${reduced ? ' lock-static' : ''}`}
      aria-label="ESP32 bi-colour LED board in its enclosure, opening up into layers and fitting back together"
    >
      <div className="lock-stage" ref={stageRef}>
        {failed ? (
          <img className="lock-fallback" src="/models/esp32_bicolor_led_preview.png" alt="Rendered ESP32 bi-colour LED board" width={1300} height={900} />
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
        <p className="lock-label">KiCad model · enclosure, DevKit and LED glow are concept stand-ins</p>
        {reduced && !failed && (
          <button type="button" className="button button-outline lock-toggle" aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
            {exploded ? 'Assemble' : 'Explode'}
          </button>
        )}
      </div>
    </section>
  );
}
