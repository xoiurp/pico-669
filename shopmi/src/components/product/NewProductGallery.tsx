"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface ImageType {
  transformedSrc: string; // foto (ou poster do vídeo)
  altText: string | null;
  video?: string; // mp4: toca mudo em loop na galeria; com controles no ampliado
}

interface NewProductGalleryProps {
  images: ImageType[];
}

const NewProductGallery: React.FC<NewProductGalleryProps> = ({ images }) => {
  // Filter out empty images
  const validImages = images.filter((img) => img.transformedSrc || img.video);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const showPrev = useCallback(
    () =>
      setLightboxIndex((i) =>
        i === null ? i : (i + validImages.length - 1) % validImages.length
      ),
    [validImages.length]
  );
  const showNext = useCallback(
    () =>
      setLightboxIndex((i) =>
        i === null ? i : (i + 1) % validImages.length
      ),
    [validImages.length]
  );

  const lightboxOpen = lightboxIndex !== null;

  // Keyboard navigation + body scroll lock while the lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxOpen, closeLightbox, showPrev, showNext]);

  if (validImages.length === 0) {
    return (
      <div className="relative flex aspect-[3/4] w-full items-center justify-center bg-placeholder">
        <span className="text-[12px] lowercase text-grey">sem imagem</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* mobile: carrossel horizontal com snap; desktop (lg+): pilha vertical.
          Fotos em 3:4 com object-cover (mesma proporção dos cards de grid). */}
      <div className="relative">
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            setCurrent(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto scrollbar-hide lg:snap-none lg:flex-col lg:gap-card-gap lg:overflow-visible"
        >
          {validImages.map((image, index) => (
            <div
              key={index}
              className="relative aspect-[3/4] w-full shrink-0 snap-center cursor-zoom-in overflow-hidden bg-placeholder"
              onClick={() => setLightboxIndex(index)}
            >
              {image.video ? (
                <video
                  src={image.video}
                  poster={image.transformedSrc || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={image.altText || "Vídeo do produto"}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={image.transformedSrc}
                  alt={image.altText || `Imagem do produto ${index + 1}`}
                  fill
                  priority={index === 0}
                  quality={90}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {/* contador — pílula translúcida sobre a foto, só no carrossel mobile */}
        {validImages.length > 1 && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 bg-white/80 px-2 py-0.5 text-[11px] lowercase text-black backdrop-blur-sm lg:hidden">
            {current + 1} / {validImages.length}
          </span>
        )}
      </div>

      {/* Lightbox — full-screen white overlay; closes on click, Esc; navigates by arrows, keyboard, swipe */}
      {lightboxOpen && validImages[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-white"
          role="dialog"
          aria-modal="true"
          aria-label="imagem ampliada"
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const deltaX = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(deltaX) > 50) {
              if (deltaX > 0) showPrev();
              else showNext();
            }
          }}
        >
          <div className="absolute inset-0 p-6 md:p-14">
            <div className="relative h-full w-full">
              {validImages[lightboxIndex].video ? (
                <video
                  key={lightboxIndex}
                  src={validImages[lightboxIndex].video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  onClick={(e) => e.stopPropagation()}
                  className="h-full w-full object-contain"
                />
              ) : (
              <Image
                src={validImages[lightboxIndex].transformedSrc}
                alt={
                  validImages[lightboxIndex].altText ||
                  `Imagem do produto ${lightboxIndex + 1}`
                }
                fill
                quality={90}
                sizes="100vw"
                className="object-contain"
              />
              )}
            </div>
          </div>

          <button
            aria-label="fechar"
            className="absolute right-4 top-4 z-10 p-2 text-black/60 transition-colors hover:text-black"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
          >
            <X size={20} strokeWidth={1.25} />
          </button>

          {validImages.length > 1 && (
            <>
              <button
                aria-label="imagem anterior"
                className="absolute left-2 top-1/2 z-10 -translate-y-1/2 p-2 text-black/60 transition-colors hover:text-black"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
              >
                <ChevronLeft size={24} strokeWidth={1.25} />
              </button>
              <button
                aria-label="próxima imagem"
                className="absolute right-2 top-1/2 z-10 -translate-y-1/2 p-2 text-black/60 transition-colors hover:text-black"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
              >
                <ChevronRight size={24} strokeWidth={1.25} />
              </button>
              <span className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-[12px] lowercase text-grey">
                {lightboxIndex + 1} / {validImages.length}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default NewProductGallery;
