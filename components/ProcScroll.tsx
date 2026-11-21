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
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { usePreferences } from './ThemeProvider';
import { cyc, ease, lerp, openness, sweep, clamp } from '@/lib/explodeMath';
import { PROC_SCENES } from './procScenes';

/* Procedural hardware chapter: a closed enclosure that opens up as the page scrolls,
   then fits back together. Used for OTPLock and the CMS controller. */
export default function ProcScroll({ scene: sceneId }: { scene: 'otp' | 'cms' }) {
  const spec = PROC_SCENES[sceneId];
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
    scene.environmentIntensity = 0.35;

    const camera = new PerspectiveCamera(30, 1, 0.05, 40);
    scene.add(new HemisphereLight('#6f8d82', '#0d1412', 0.4));
    const key = new DirectionalLight('#fff0dc', 2.6);
    key.position.set(1.6, 3, 2.2);
    scene.add(key);
    const rim = new PointLight(spec.accent, 6, 9, 1.6);
    rim.position.set(-1.8, 0.9, -1.4);
    scene.add(rim);
    const cool = new PointLight('#7FB6A2', 2, 8, 1.8);
    cool.position.set(1.8, 0.2, 1.6);
    scene.add(cool);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(256, 256), 0.55, 0.7, 0.92));
    composer.addPass(new OutputPass());

    const built = spec.build();
    scene.add(built.root);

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
      for (const pt of built.parts) {
        const x = cyc(p, pt.a, pt.b);
        pt.obj.position.copy(pt.rest).addScaledVector(pt.away, x);
        if (pt.tilt) pt.obj.rotation.set(pt.tilt.x * x, pt.tilt.y * x, pt.tilt.z * x);
      }
      built.update(p);

      const e = openness(p);
      const still = reducedRef.current;
      const az = still ? -0.55 : sweep(p, 0.55, -0.75, 0.32) + pointerRef.current * 0.09;
      const el = still ? 0.34 : lerp(0.46, 0.17, e);
      const aspect = camera.aspect || 1;
      const fit = Math.max(1, 1.2 / aspect);
      const dist = lerp(spec.dist[0], spec.dist[1], ease(e)) * fit;
      const wide = aspect > 1.1;
      lookAt.set(wide ? -0.07 * dist : 0, lerp(spec.lookY[0], spec.lookY[1], e), 0);
      camera.position.set(
        lookAt.x + dist * Math.sin(az) * Math.cos(el),
        lookAt.y + dist * Math.sin(el),
        lookAt.z + dist * Math.cos(az) * Math.cos(el)
      );
      camera.lookAt(lookAt);
      composer.render();
      stageEl.style.setProperty('--p', p.toFixed(4));
      let s = 0;
      spec.stages.forEach((st, i) => { if (p >= st.at) s = i; });
      if (s !== lastStage) { lastStage = s; setStage(s); }
    };

    const tick = () => {
      raf = 0;
      if (disposed) return;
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

    resize();
    current = -1;
    kick();
    setReady(true);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      io.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => { (m as MeshStandardMaterial).map?.dispose(); m.dispose(); });
      });
      composer.dispose();
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss(); // skip on dev double-mount: a lost context cannot be reused
    };
  }, [spec]);

  return (
    <section
      ref={sectionRef}
      className={`lock-scroll board-scroll proc-scroll${reduced ? ' lock-static' : ''}`}
      aria-label={spec.aria}
    >
      <div className="lock-stage" ref={stageRef}>
        {failed ? (
          <img className="lock-fallback" src={spec.fallback} alt={spec.fallbackAlt} width={1600} height={900} />
        ) : (
          <canvas ref={canvasRef} className={`lock-canvas${ready ? ' ready' : ''}`} aria-hidden="true" />
        )}
        {!ready && !failed && <p className="lock-loading" role="status">Loading model…</p>}
        <ol className="lock-copy">
          {spec.stages.map((s, i) => (
            <li key={s.kicker} className={i === stage ? 'is-active' : ''}>
              <span className="lock-kicker">{s.kicker}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="lock-meter" aria-hidden="true"><i /></div>
        <p className="lock-label">{spec.label}</p>
        {reduced && !failed && (
          <button type="button" className="button button-outline lock-toggle" aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
            {exploded ? 'Assemble' : 'Explode'}
          </button>
        )}
      </div>
    </section>
  );
}
