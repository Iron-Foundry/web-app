interface Props {
  src: string;
  alt: string;
  onClose: () => void;
}

/** One image over the whole page. A press outside the image closes it. */
export function ImageLightbox({ src, alt, onClose }: Props): React.ReactElement {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={onClose}>
      <img
        src={src}
        alt={alt}
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
