import { BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Object3D, SRGBColorSpace, TorusGeometry, Vector3 } from 'three';
import { ease, lerp, smooth } from '@/lib/explodeMath';

/* Concept enclosures with GENERIC stand-in internals, built in code.
   Nothing here is exported from a real board: the trace art is random, the parts are plain boxes.
   That keeps the real OTPLock and CMS layouts out of the browser while still showing the idea. */

export type Part = { obj: Object3D; rest: Vector3; away: Vector3; a: number; b: number; tilt?: Vector3 };
export type Built = { root: Group; parts: Part[]; update: (p: number) => void };
export type Stage = { at: number; kicker: string; title: string; body: string };
export type ProcSpec = {
  id: 'otp' | 'cms';
  aria: string;
  label: string;
  fallback: string;
  fallbackAlt: string;
  accent: string;
  dist: [number, number];
  lookY: [number, number];
  stages: Stage[];
  build: () => Built;
};

type MO = { r?: number; m?: number; e?: string; ei?: number };
const M = (color: string, o: MO = {}) =>
  new MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0.05, emissive: new Color(o.e ?? '#000000'), emissiveIntensity: o.ei ?? 0 });
type Mat = MeshStandardMaterial | MeshStandardMaterial[];
const box = (w: number, h: number, d: number, m: Mat, x = 0, y = 0, z = 0) => {
  const me = new Mesh(new BoxGeometry(w, h, d), m);
  me.position.set(x, y, z);
  return me;
};
const cyl = (r: number, h: number, m: MeshStandardMaterial, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 28) => {
  const me = new Mesh(new CylinderGeometry(r, r, h, seg), m);
  me.position.set(x, y, z);
  if (axis === 'x') me.rotation.z = Math.PI / 2;
  if (axis === 'z') me.rotation.x = Math.PI / 2;
  return me;
};
const group = (x: number, y: number, z: number, ...kids: Object3D[]) => {
  const g = new Group();
  g.position.set(x, y, z);
  kids.forEach((k) => g.add(k));
  return g;
};
const part = (obj: Group, away: [number, number, number], a: number, b: number, tilt?: [number, number, number]): Part => ({
  obj, rest: obj.position.clone(), away: new Vector3(...away), a, b, tilt: tilt ? new Vector3(...tilt) : undefined
});

function traceTexture(seed: number, bg: string, fg: string, w: number, d: number) {
  const W = 512, H = Math.max(64, Math.round(512 * d / w));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let s = seed;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  g.strokeStyle = fg; g.fillStyle = fg; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.85;
  for (let i = 0; i < 56; i++) {
    g.lineWidth = 2 + r() * 2.4;
    let x = r() * W, y = r() * H;
    g.beginPath(); g.moveTo(x, y);
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const a = Math.floor(r() * 8) * Math.PI / 4, len = 28 + r() * 90;
      x += Math.cos(a) * len; y += Math.sin(a) * len; g.lineTo(x, y);
    }
    g.stroke(); g.beginPath(); g.arc(x, y, 3.6, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 0.55;
  for (let i = 0; i < 4; i++) { const px = r() * (W - 80), py = r() * (H - 40); for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) g.fillRect(px + a * 11, py + b * 11, 6, 6); }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function pcbSlab(w: number, d: number, seed: number, bg: string, fg: string, edge: string, thick = 0.03) {
  const top = new MeshStandardMaterial({ map: traceTexture(seed, bg, fg, w, d), roughness: 0.45, metalness: 0.12 });
  const side = M(edge, { r: 0.6 });
  return box(w, thick, d, [side, side, top, side, side, side]);
}

function tray(W: number, D: number, H: number, t: number, m: MeshStandardMaterial) {
  const g = new Group();
  g.add(box(W, t, D, m, 0, -H / 2 + t / 2, 0));
  g.add(box(W, H, t, m, 0, 0, D / 2 - t / 2));
  g.add(box(W, H, t, m, 0, 0, -D / 2 + t / 2));
  g.add(box(t, H, D - 2 * t, m, W / 2 - t / 2, 0, 0));
  g.add(box(t, H, D - 2 * t, m, -W / 2 + t / 2, 0, 0));
  return g;
}

/* ---------- OTPLock: lid, tray, controller, relay, solenoid with a bolt that retracts ---------- */
function buildOtp(): Built {
  const root = new Group();
  const parts: Part[] = [];
  const shell = M('#2b3532', { r: 0.55, m: 0.18 });
  const shellLight = M('#394642', { r: 0.5, m: 0.18 });
  const steel = M('#b9c2c6', { r: 0.28, m: 0.9 });
  const copper = M('#b4693a', { r: 0.4, m: 0.75 });
  const green = M('#2f8f58', { r: 0.5 });
  const ringMat = M('#1b2321', { r: 0.4, e: '#d6573f', ei: 0.8 });
  const lockedC = new Color('#d6573f'), openC = new Color('#3fe08a');

  const base = tray(1.7, 0.9, 0.36, 0.04, shell);
  const standoffs = group(0, -0.09, 0, ...[[-0.68, -0.3], [0.28, -0.3], [-0.68, 0.3], [0.28, 0.3]].map(([x, z]) => cyl(0.03, 0.12, M('#c9b27a', { r: 0.35, m: 0.8 }), x, 0, z)));
  const board = group(-0.2, -0.025, 0, pcbSlab(1.12, 0.72, 11, '#16372f', '#9c8650', '#0d1b17'));
  const mcu = group(-0.5, 0.0075, -0.2,
    box(0.3, 0.035, 0.22, M('#b8c0c4', { r: 0.3, m: 0.85 })),
    box(0.12, 0.012, 0.22, M('#1d3b32'), -0.21, -0.01, 0),
    box(0.12, 0.002, 0.06, M('#10181a'), 0, 0.019, 0),
    ...[0, 1, 2, 3, 4].map((i) => box(0.1, 0.002, 0.012, M('#d7b56f', { m: 0.8, r: 0.35 }), -0.21, 0.0, -0.09 + i * 0.045)));
  const relay = group(0.05, 0.075, 0.2, box(0.2, 0.17, 0.16, M('#2a63b8', { r: 0.45 })), box(0.14, 0.004, 0.08, M('#dbe4ee'), 0, 0.087, 0));
  const terminal = group(0.2, 0.05, -0.26, box(0.22, 0.12, 0.12, green), cyl(0.028, 0.02, steel, -0.05, 0.07, 0), cyl(0.028, 0.02, steel, 0.05, 0.07, 0));
  const caps = group(-0.1, 0.045, -0.27, ...[-0.05, 0.06].flatMap((x) => [cyl(0.045, 0.11, M('#1a2224'), x, 0, 0), cyl(0.046, 0.02, M('#7a93a8'), x, 0.04, 0)]));

  const plunger = group(0.23, 0, 0, cyl(0.04, 0.5, steel, 0, 0, 0, 'x'), box(0.05, 0.15, 0.09, steel, 0.25, 0, 0));
  const solenoid = group(0.6, -0.02, 0,
    cyl(0.12, 0.44, copper, 0, 0, 0, 'x'), cyl(0.135, 0.03, steel, -0.205, 0, 0, 'x'), cyl(0.135, 0.03, steel, 0.205, 0, 0, 'x'), plunger);

  const lid = group(0, 0.2, 0, box(1.7, 0.04, 0.9, shellLight));
  const ring = new Mesh(new TorusGeometry(0.12, 0.016, 16, 48), ringMat);
  ring.rotation.x = -Math.PI / 2; ring.position.set(-0.45, 0.032, 0.05);
  lid.add(ring);
  lid.add(box(0.36, 0.004, 0.16, M('#06100f', { r: 0.2, m: 0.2, e: '#7FB6A2', ei: 0.25 }), 0.15, 0.022, 0.05));
  lid.add(box(0.5, 0.002, 0.04, M('#EBC88D', { r: 0.6 }), 0.15, 0.021, -0.2));

  parts.push(
    part(base, [0, -0.32, 0], 0.35, 0.95),
    part(standoffs, [0, 0.12, 0], 0.2, 0.6),
    part(board, [0, 0.28, 0], 0.15, 0.55),
    part(mcu, [0, 0.62, -0.05], 0.35, 0.8, [0, 0.35, 0]),
    part(relay, [0.05, 0.82, 0.1], 0.3, 0.75),
    part(terminal, [0.1, 0.9, -0.05], 0.4, 0.85),
    part(caps, [0, 0.5, -0.1], 0.25, 0.65),
    part(solenoid, [0.1, 0.9, 0.05], 0.45, 0.92, [0, 0, -0.15]),
    part(lid, [0, 1.3, 0], 0, 0.4, [0, 0, 0.12])
  );
  parts.forEach((p) => root.add(p.obj));

  return {
    root, parts,
    update(p) {
      const k = smooth(0.9, 0.95, p);
      ringMat.emissive.copy(lockedC).lerp(openC, k);
      ringMat.emissiveIntensity = 0.7 + 0.25 * Math.sin(p * 70) + k * 2.4;
      plunger.position.x = lerp(0.23, -0.05, ease(smooth(0.92, 0.985, p)));
    }
  };
}

/* ---------- CMS controller: DIN-style box, plug-in cards that slot into sockets, status LEDs ---------- */
function buildCms(): Built {
  const root = new Group();
  const parts: Part[] = [];
  const shell = M('#56646b', { r: 0.4, m: 0.7 });
  const lidMat = M('#6b7b83', { r: 0.35, m: 0.7 });
  const green = M('#2f8f58', { r: 0.5 });
  const steel = M('#b9c2c6', { r: 0.28, m: 0.9 });
  const gold = M('#d7b56f', { r: 0.3, m: 0.9 });
  const blue = M('#2a63b8', { r: 0.45 });
  const black = M('#12181a', { r: 0.5 });
  const ledColors = ['#5fe09a', '#5fe09a', '#f0b24a', '#e0584a', '#5fe09a'];
  const ledMats = ledColors.map((c) => M('#1a2220', { r: 0.4, e: c, ei: 0.3 }));
  const lensMats = ledColors.map((c) => M('#1a2220', { r: 0.2, e: c, ei: 0.3 }));

  const base = tray(1.6, 1.0, 0.4, 0.04, shell);
  const standoffs = group(0, -0.1, 0, ...[[-0.62, -0.34], [0.62, -0.34], [-0.62, 0.34], [0.62, 0.34]].map(([x, z]) => cyl(0.03, 0.12, M('#c9b27a', { r: 0.35, m: 0.8 }), x, 0, z)));
  const board = group(0, -0.02, 0, pcbSlab(1.4, 0.8, 23, '#17232c', '#2f6a76', '#0a1216', 0.035),
    box(0.5, 0.05, 0.05, black, -0.35, 0.04, 0), box(0.5, 0.05, 0.05, black, 0.15, 0.04, 0),
    ...ledMats.map((m, i) => cyl(0.018, 0.03, m, 0.15 + i * 0.1, 0.03, 0.34)));
  const terms = group(0, 0.045, -0.3, ...[0, 1, 2, 3, 4, 5].flatMap((i) => [box(0.12, 0.1, 0.12, green, -0.55 + i * 0.15, 0, 0), cyl(0.026, 0.02, steel, -0.55 + i * 0.15, 0.06, 0)]));
  const relays = group(0, 0.055, 0.2, ...[0, 1, 2, 3].map((i) => box(0.14, 0.12, 0.12, blue, -0.55 + i * 0.17, 0, 0)));
  const mcu = group(0.54, 0.015, -0.05, box(0.3, 0.04, 0.3, M('#b8c0c4', { r: 0.3, m: 0.85 })), box(0.2, 0.018, 0.12, M('#e8e0c8', { r: 0.5 }), 0, 0.029, 0.03));

  const card = (x: number, seed: number, kind: 'in' | 'out') => {
    const faceTex = new MeshStandardMaterial({ map: traceTexture(seed, '#1c5b49', '#d3b36a', 0.46, 0.3), roughness: 0.45, metalness: 0.1 });
    const side = M('#0e2a22', { r: 0.6 });
    const plate = box(0.46, 0.3, 0.02, [side, side, side, side, faceTex, faceTex]);
    const g = group(x, 0.18, 0, plate, box(0.4, 0.03, 0.021, gold, 0, -0.135, 0));
    if (kind === 'in') [-0.12, 0.04, 0.16].forEach((cx) => { g.add(box(0.1, 0.05, 0.012, black, cx, 0.03, 0.016)); g.add(box(0.1, 0.05, 0.012, black, cx, 0.03, -0.016)); });
    else { [-0.1, 0.1].forEach((cx) => g.add(box(0.14, 0.12, 0.014, blue, cx, 0.04, 0.017))); g.add(box(0.36, 0.04, 0.012, black, 0, -0.07, -0.016)); }
    return g;
  };
  const cardA = card(-0.35, 31, 'in'), cardB = card(0.15, 47, 'out');

  const lid = group(0, 0.2, 0, box(1.6, 0.04, 1.0, lidMat));
  lensMats.forEach((m, i) => lid.add(cyl(0.028, 0.05, m, 0.15 + i * 0.1, 0, 0.34)));
  lid.add(box(0.5, 0.003, 0.14, M('#1b2326', { r: 0.5 }), -0.35, 0.022, 0.3));
  lid.add(box(0.36, 0.002, 0.02, M('#EBC88D', { r: 0.6 }), -0.35, 0.0235, 0.3));

  parts.push(
    part(base, [0, -0.32, 0], 0.35, 0.95),
    part(standoffs, [0, 0.12, 0], 0.2, 0.55),
    part(board, [0, 0.26, 0], 0.15, 0.5),
    part(cardA, [0, 1.0, 0], 0.05, 0.45),
    part(cardB, [0, 1.15, 0.05], 0.12, 0.52),
    part(terms, [0, 0.85, -0.12], 0.3, 0.7),
    part(relays, [0, 0.62, 0.14], 0.35, 0.78),
    part(mcu, [0.12, 0.72, 0], 0.4, 0.85, [0, -0.3, 0]),
    part(lid, [0, 1.35, 0], 0, 0.4, [0, 0, -0.1])
  );
  parts.forEach((p) => root.add(p.obj));

  return {
    root, parts,
    update(p) {
      const on = smooth(0.84, 0.92, p);
      ledMats.forEach((m, i) => {
        const wave = Math.pow(Math.max(0, Math.cos((p - 0.9) * 50 - i * 0.8)), 4);
        const v = 0.25 + 0.12 * Math.sin(p * 60 + i) + on * (0.3 + 3 * wave);
        m.emissiveIntensity = v;
        lensMats[i].emissiveIntensity = v;
      });
    }
  };
}

export const PROC_SCENES: Record<'otp' | 'cms', ProcSpec> = {
  otp: {
    id: 'otp',
    aria: 'OTPLock concept enclosure opening up, then fitting back together',
    label: 'Concept enclosure · internals are generic stand-ins, not the real layout',
    fallback: '/models/blur_otp_0.webp',
    fallbackAlt: 'Deliberately blurred render of the OTPLock prototype',
    accent: '#EBC88D',
    dist: [2.9, 5.6],
    lookY: [0.0, 0.3],
    stages: [
      { at: 0, kicker: '01 · Enclosed', title: 'A lock controller in a box.', body: 'A concept enclosure around an ESP32-S3 controller and a 12 V solenoid. The real design is still in development.' },
      { at: 0.12, kicker: '02 · Open it up', title: 'Lid off, everything visible.', body: 'The controller takes the code, a relay handles the 12 V load, and the solenoid pulls the bolt.' },
      { at: 0.3, kicker: '03 · The parts', title: 'Controller, relay, bolt.', body: 'Each part is shown as a plain stand-in, so the idea reads without exposing the prototype board.' },
      { at: 0.6, kicker: '04 · Fit together', title: 'It drops back into place.', body: 'Board, relay and solenoid seat into the tray in reverse order, and the lid closes last.' },
      { at: 0.86, kicker: '05 · Unlock', title: 'Code accepted, bolt retracts.', body: 'The status ring turns green and the solenoid draws the bolt back inside the box.' }
    ],
    build: buildOtp
  },
  cms: {
    id: 'cms',
    aria: 'CMS controller concept enclosure opening up, then fitting back together',
    label: 'Concept enclosure · internals are generic stand-ins, client layout not shown',
    fallback: '/models/blur_cms_0.webp',
    fallbackAlt: 'Deliberately blurred render of the CMS controller',
    accent: '#7FB6A2',
    dist: [3.0, 5.8],
    lookY: [0.0, 0.3],
    stages: [
      { at: 0, kicker: '01 · Enclosed', title: 'The controller behind the field system.', body: 'A concept enclosure for an ESP32-based controller with sensor-zone inputs, a keypad link and relay outputs for alarms.' },
      { at: 0.12, kicker: '02 · Open it up', title: 'Lid off.', body: 'Inside, a motherboard carries the screw terminals, the relays and the main module.' },
      { at: 0.3, kicker: '03 · Plug-in cards', title: 'Cards that slot in.', body: 'Inputs and outputs sit on separate cards, so a zone can be added or swapped without touching the rest.' },
      { at: 0.6, kicker: '04 · Fit together', title: 'Everything slots back in.', body: 'The board seats on its standoffs, the cards drop into their sockets, and the lid closes.' },
      { at: 0.86, kicker: '05 · Online', title: 'Zones reporting.', body: 'Status lights report each zone. The internals here are generic stand-ins; the client layout stays private.' }
    ],
    build: buildCms
  }
};
