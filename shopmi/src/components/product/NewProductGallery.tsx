"use client";

import React from "react";
import Image from "next/image";
import { Bookmark } from "lucide-react";

interface ImageType {
  transformedSrc: string;
  altText: string | null;
}

interface NewProductGalleryProps {
  images: ImageType[];
}

const NewProductGallery: React.FC<NewProductGalleryProps> = ({ images }) => {
  // Filter out empty images
  const validImages = images.filter((img) => img.transformedSrc);

  if (validImages.length === 0) {
    return (
      <div className="relative flex aspect-square w-full items-center justify-center bg-placeholder">
        <span className="text-[12px] lowercase text-grey">sem imagem</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-card-gap">
      {validImages.map((image, index) => (
        <div
          key={index}
          className="relative aspect-square w-full overflow-hidden bg-placeholder"
        >
          <Image
            src={image.transformedSrc}
            alt={image.altText || `Imagem do produto ${index + 1}`}
            fill
            priority={index === 0}
            quality={90}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-6"
          />
          {index === 0 && (
            <button
              aria-label="adicionar aos favoritos"
              className="absolute right-3 top-3 z-10 text-black/50 transition-colors hover:text-black"
            >
              <Bookmark size={15} strokeWidth={1.25} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default NewProductGallery;
