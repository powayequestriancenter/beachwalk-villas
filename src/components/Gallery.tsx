"use client";

import Image from "next/image";
import { useState } from "react";

interface GalleryProps {
  images: string[];
  title: string;
}

/** Villa photo gallery: large featured image with a clickable thumbnail strip. */
export default function Gallery({ images, title }: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (images.length === 0) return null;

  return (
    <div className="w-full">
      {/* Main featured image */}
      <div className="aspect-[16/10] overflow-hidden mb-3 rounded-card shadow-[var(--shadow-soft)] relative">
        <Image
          src={images[activeIndex]}
          alt={`${title} view ${activeIndex + 1}`}
          fill
          priority
          sizes="(min-width: 1280px) 760px, (min-width: 1024px) 60vw, 100vw"
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {images.map((src, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={src}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`View image ${i + 1} of ${images.length}`}
                aria-pressed={isActive}
                className={`relative aspect-square overflow-hidden rounded-lg focus:outline-none focus:ring-2 focus:ring-seafoam transition-all duration-150 ${
                  isActive ? "ring-2 ring-seafoam opacity-100" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt={`${title} thumbnail ${i + 1}`} fill sizes="128px" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
