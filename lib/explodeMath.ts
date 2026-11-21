/* Shared timeline for the hardware scenes: closed box -> parts fly apart -> parts fit back in.
   Every part has a normalised window (a..b) in 0..1. Parts that leave first return last. */
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const OUT0 = 0.06, OUT1 = 0.5;   /* explode phase  */
const IN0 = 0.56, IN1 = 0.94;    /* re-fit phase   */

/** 0 = seated in the box, 1 = fully apart. */
export function cyc(p: number, a: number, b: number) {
  const out = ease(smooth(OUT0 + a * (OUT1 - OUT0), OUT0 + b * (OUT1 - OUT0), p));
  const back = ease(smooth(IN0 + (1 - b) * (IN1 - IN0), IN0 + (1 - a) * (IN1 - IN0), p));
  return out * (1 - back);
}

/** 0 = closed box (camera close), 1 = fully open (camera pulled back). */
export function openness(p: number) {
  return smooth(0.04, 0.3, p) * (1 - smooth(0.62, 0.92, p));
}

/** Camera azimuth sweep: swings round while the box opens, then settles back for the re-fit. */
export function sweep(p: number, from: number, mid: number, to: number) {
  return p < 0.5 ? lerp(from, mid, ease(p / 0.5)) : lerp(mid, to, ease((p - 0.5) / 0.5));
}
