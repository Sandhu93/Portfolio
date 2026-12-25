/* One wide picture with a caption, shown under the case-study header. */
export type CaseFig = { src: string; w: number; h: number; alt: string; cap: string };
export default function CaseFigure({ f }: { f: CaseFig }) {
  return (
    <figure className="case-figure">
      <img src={f.src} width={f.w} height={f.h} alt={f.alt} decoding="async" />
      <figcaption>{f.cap}</figcaption>
    </figure>
  );
}
