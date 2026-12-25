import Zoom from '../notebook/Zoom';
/* One wide picture with a caption, shown under the case-study header. */
export type CaseFig = { src: string; w: number; h: number; alt: string; cap: string };
export default function CaseFigure({ f }: { f: CaseFig }) {
  return (
    <figure className="case-figure">
      <Zoom src={f.src} w={f.w} h={f.h} alt={f.alt} lazy={false} />
      <figcaption>{f.cap}</figcaption>
    </figure>
  );
}
