/* Tiny looping glyphs for the three service columns. CSS only, static when motion is reduced. */
export default function ServiceGlyph({ kind }: { kind: 'iot' | 'ai' | 'web' }) {
  return (
    <svg className={`glyph glyph-${kind}`} viewBox="0 0 96 40" aria-hidden="true">
      {kind === 'iot' && <path className="g-wave" d="M2 20 H16 L21 8 L29 32 L35 14 L40 20 H58 L63 8 L71 32 L77 14 L82 20 H94" />}
      {kind === 'ai' && [0, 1, 2].map((i) => <rect key={i} className="g-bar" x="4" y={6 + i * 12} width={[70, 52, 38][i]} height="6" rx="3" style={{ animationDelay: `${i * 0.45}s` }} />)}
      {kind === 'web' && [0, 1, 2].map((i) => <rect key={i} className={`g-layer g-layer${i}`} x="10" y={4 + i * 11} width="60" height="9" rx="3" />)}
    </svg>
  );
}
