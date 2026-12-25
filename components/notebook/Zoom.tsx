/* A picture that opens full screen. The button is picked up by ImageViewer. */
export default function Zoom({ src, w, h, alt, lazy = true }: { src: string; w: number; h: number; alt: string; lazy?: boolean }) {
  return (
    <button type="button" className="zoom" data-zoom={src} data-alt={alt} aria-label={`Enlarge: ${alt}`}>
      <img src={src} width={w} height={h} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
    </button>
  );
}
