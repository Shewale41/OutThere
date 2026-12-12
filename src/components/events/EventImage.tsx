import { useState } from "react";

interface EventImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

function ImageAsset({ src, alt, className }: Required<EventImageProps> & { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`event-image-fallback ${className}`} aria-label={alt} role="img">
        <span className="fallback-sun" aria-hidden="true">✳</span>
        <span className="fallback-word">GOOD<br />THINGS<br />HAPPEN<br />OUT HERE</span>
        <span className="fallback-orbit" aria-hidden="true" />
      </div>
    );
  }
  return <img className={`event-image ${className}`} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

export function EventImage({ src, alt, className = "" }: EventImageProps) {
  if (!src) {
    return (
      <div className={`event-image-fallback ${className}`} aria-label={alt} role="img">
        <span className="fallback-sun" aria-hidden="true">✳</span>
        <span className="fallback-word">GOOD<br />THINGS<br />HAPPEN<br />OUT HERE</span>
        <span className="fallback-orbit" aria-hidden="true" />
      </div>
    );
  }
  return <ImageAsset key={src} src={src} alt={alt} className={className} />;
}
