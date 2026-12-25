/* Pen sketches of the idea behind each research area. They are explanatory drawings, not figures from the papers. */
const Sheet = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <svg viewBox="0 0 420 300" role="img" aria-label={label} className="sketch">
    <filter id="pen" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" />
      <feDisplacementMap in="SourceGraphic" scale="3.2" />
    </filter>
    {children}
  </svg>
);

export function LedgerSketch() {
  return (
    <Sheet label="Sketch: low-power devices writing to a chain of linked blocks">
      <g className="ink" filter="url(#pen)">
        <rect x="42" y="34" width="62" height="46" rx="6" /><path d="M54 50h16M54 62h34M58 34V22M88 34V22" />
        <circle cx="210" cy="56" r="26" /><path d="M198 56h7l5-11 6 22 5-11h7M196 32l6-14h16l6 14M196 80l6 14h16l6-14" />
        <rect x="312" y="40" width="70" height="38" rx="4" /><path d="M326 40l-8-22M368 40l8-22M324 60h6M338 60h6M352 60h6" />
        <path className="dash" d="M74 88C76 130 84 150 88 176M210 100C212 130 204 150 190 176M346 86C342 130 318 150 292 176" />
        <path d="M80 166l8 12 7-13M186 165l3 14 12-8M296 163l-5 15 15-3" />
        <path d="M40 188h72v54H40zM132 188h72v54h-72zM224 188h72v54h-72zM316 188h72v54h-72z" />
        <path d="M112 215h20M204 215h20M296 215h20" />
        <path className="thin" d="M52 204h46M52 216h34M52 228h40M144 204h46M144 216h34M144 228h40M236 204h46M236 216h34M236 228h40M328 204h46M328 216h34M328 228h40" />
      </g>
      <text x="91" y="140">low-power</text><text x="102" y="162">devices</text>
      <text x="142" y="278">a shared, linked record</text>
    </Sheet>
  );
}

const polar = (r: number, deg: number) => `${(150 + r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(150 + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
export function MotorSketch() {
  return (
    <Sheet label="Sketch: cross-section of a switched reluctance motor with wound stator poles and a salient rotor without magnets">
      <g className="ink" filter="url(#pen)">
        <circle cx="150" cy="150" r="128" /><circle cx="150" cy="150" r="106" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a}>
            <path d={`M${polar(106, a - 11)}L${polar(66, a - 17)}A66 66 0 0 1 ${polar(66, a + 17)}L${polar(106, a + 11)}`} />
            <path className="coil" d={`M${polar(100, a - 20)}L${polar(78, a + 22)}M${polar(94, a - 22)}L${polar(72, a + 22)}M${polar(84, a - 24)}L${polar(70, a + 10)}`} />
          </g>
        ))}
        <path d={[0, 90, 180, 270].map((a, i) => `${i ? 'L' : 'M'}${polar(62, a + 4)}A62 62 0 0 1 ${polar(62, a + 34)}L${polar(34, a + 46)}A34 34 0 0 1 ${polar(34, a + 82)}L${polar(62, a + 94)}`).join('') + 'Z'} />
        <circle cx="150" cy="150" r="11" />
        <path className="thin" d="M236 66C262 50 282 48 300 50M168 164C214 210 260 222 300 224" />
      </g>
      <text x="304" y="48">windings,</text><text x="304" y="70">no magnets</text>
      <text x="304" y="226">toothed</text><text x="304" y="248">rotor</text>
    </Sheet>
  );
}

export function MalwareSketch() {
  const shades = [3, 9, 5, 1, 7, 8, 2, 6, 9, 4, 4, 7, 1, 8, 2, 9, 5, 3, 6, 1, 2, 6, 8, 4, 7];
  return (
    <Sheet label="Sketch: a program file turned into a grayscale image, passed through a convolutional network and grouped into clusters">
      <g filter="url(#pen)">
        {shades.map((s, i) => <rect key={i} className="pixel" x={132 + (i % 5) * 18} y={66 + Math.floor(i / 5) * 18} width="18" height="18" style={{ opacity: s / 10 }} />)}
        <g className="ink">
          <path d="M22 62h52l18 18v78H22zM74 62v18h18" />
          <path className="thin" d="M34 92h44M34 106h32M34 120h44M34 134h26" />
          <path d="M100 110h22M113 103l10 7-10 7" />
          <path d="M132 66h90v90h-90z" />
          <path d="M230 110h20M241 103l10 7-10 7" />
          <path d="M262 66h38v92h-38zM300 66l14 12v92l-14-12M314 170h-38l-14-12" />
          <path d="M322 84h26v62h-26zM348 84l10 9v62l-10-9" />
          <path d="M362 160C370 186 350 204 318 214M330 202l-13 13 17 3" />
          <ellipse cx="96" cy="236" rx="46" ry="32" /><ellipse cx="200" cy="246" rx="40" ry="28" /><ellipse cx="290" cy="236" rx="34" ry="30" />
        </g>
        <g className="dots">
          {[[78, 228], [96, 246], [112, 226], [90, 222], [190, 240], [210, 252], [204, 234], [282, 228], [298, 244], [284, 248]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" />)}
        </g>
      </g>
      <text x="30" y="46">program file</text><text x="142" y="46">as an image</text><text x="282" y="46">CNN</text>
      <text x="160" y="296">similar files, grouped</text>
    </Sheet>
  );
}
