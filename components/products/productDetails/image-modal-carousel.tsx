"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Portal from "@/components/Portal";

interface ImageModalCarouselProps {
  images: Array<{
    url: string;
    altText: string;
    position: number;
  }>;
  isOpen: boolean;
  onClose: () => void;
  initialIndex?: number;
}

export function ImageModalCarousel({
  images,
  isOpen,
  onClose,
  initialIndex = 0
}: ImageModalCarouselProps) {
  // We only need one state to track the current image index.
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex);

  // Reset current index when modal opens.
  React.useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  // --- Navigation Handlers ---
  const handlePrevious = () => {
    // Go to the previous image only if not at the beginning.
    if (currentIndex > 0) {
      setCurrentIndex((current) => current - 1);
    }
  };

  const handleNext = () => {
    // Go to the next image only if not at the end.
    if (currentIndex < images.length - 1) {
      setCurrentIndex((current) => current + 1);
    }
  };

  // Handle keyboard navigation
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          handlePrevious();
          break;
        case "ArrowRight":
          event.preventDefault();
          handleNext();
          break;
        case "Escape":
          event.preventDefault();
          onClose();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex, images.length]); // Updated dependencies

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handleBackdropClick = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    const isImageClick = target.closest('[data-image-container]');
    const isArrowClick = target.closest('[data-arrow-button]');
    const isCloseButton = target.closest('[data-close-button]');

    if (event.target === event.currentTarget && !isImageClick && !isArrowClick && !isCloseButton) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <div
        className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onClick={handleBackdropClick}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-[55] p-2 text-white rounded-full transition-colors"
          aria-label="Close modal"
          data-close-button
        >
          <X className="h-6 w-6" />
        </button>
        {/* Previous button */}
        {images.length > 1 && (
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0} // Disable when at the first image
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 text-white hover:bg-white/50 rounded-full transition-colors h-12 w-12 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous image"
            data-arrow-button
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {/* Main image container */}
        <div className="relative w-full h-full max-w-5xl max-h-screen p-4 flex items-center justify-center overflow-hidden" data-image-container>
          {/* Main image slider */}
          <div
            className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-in-out"
            style={{
              transform: `translateX(-${currentIndex * 100}%)`,
            }}
          >
            {/* Regular images */}
            {images.map((image, index) => (
              <div
                key={index}
                className="absolute inset-0 w-full h-full flex items-center justify-center"
                style={{ left: `${index * 100}%` }}
              >
                <Image
                  src={image.url || "data:image/svg+xml;base64,..."}
                  alt={image.altText || "Product image"}
                  fill
                  className="object-contain"
                  priority={index === currentIndex}
                  sizes="100vw"
                />
              </div>
            ))}
          </div>
        </div>
        {/* Next button */}
        {images.length > 1 && (
          <button
            onClick={handleNext}
            disabled={currentIndex === images.length - 1} // Disable when at the last image
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 text-white hover:bg-white/50 rounded-full transition-colors h-12 w-12 aspect-square flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next image"
            data-arrow-button
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
            {currentIndex + 1} / {images.length}
          </div>
        )}
        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex space-x-2 bg-black/30 rounded-lg p-2 max-w-md overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`relative w-12 h-12 flex-shrink-0 rounded border-2 transition-colors ${
                  index === currentIndex
                    ? "border-white"
                    : "border-transparent hover:border-white/50"
                }`}
              >
                <Image
                  src={image.url}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  className="object-cover rounded"
                  sizes="48px"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </Portal>
  );
}