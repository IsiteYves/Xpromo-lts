"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ImageModalCarousel } from "./image-modal-carousel";

interface ProductCarouselProps {
  images: Array<{
    url: string;
    altText: string;
    position: number;
  }>;
  selectedIndex?: number;
  onIndexChange?: (index: number) => void;
}

export function ProductCarousel({ images, selectedIndex: externalSelectedIndex, onIndexChange }: ProductCarouselProps) {
  const [internalSelectedIndex, setInternalSelectedIndex] = React.useState(0);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const thumbnailsRef = React.useRef<HTMLDivElement>(null);

  const selectedIndex = externalSelectedIndex !== undefined ? externalSelectedIndex : internalSelectedIndex;
  const setSelectedIndex = (index: number) => {
    if (onIndexChange) {
      onIndexChange(index);
    } else {
      setInternalSelectedIndex(index);
    }
  };

  const handlePrevious = () => {
    const newIndex = selectedIndex === 0 ? images.length - 1 : selectedIndex - 1;
    setSelectedIndex(newIndex);
    scrollToThumbnail(newIndex);
  };

  const handleNext = () => {
    const newIndex = selectedIndex === images.length - 1 ? 0 : selectedIndex + 1;
    setSelectedIndex(newIndex);
    scrollToThumbnail(newIndex);
  };

  const scrollToThumbnail = (index: number) => {
    if (thumbnailsRef.current) {
      const thumbnails = thumbnailsRef.current.children;
      const targetThumbnail = thumbnails[index] as HTMLElement;

      // Scroll the container to make the target thumbnail visible
      thumbnailsRef.current.scrollTo({
        left: targetThumbnail.offsetLeft - thumbnailsRef.current.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  return (
    <div>
      {/* Main Image */}
      <div className="w-full bg-white p-4">
        <Image
          src={images[selectedIndex]?.url || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4="}
          alt="Product image"
          width={800}
          height={800}
          className="w-full h-auto object-contain cursor-pointer hover:opacity-90 transition-opacity"
          priority
          onClick={() => setIsModalOpen(true)}
        />
      </div>

      {/* Thumbnails and Controls */}
      <div className="relative mt-15">
        <div className="flex items-center space-x-2 sm:space-x-4 px-5">
          {/* Previous Button */}
          <div
            className="absolute flex items-center justify-center left-2 sm:-left-5 cursor-pointer z-10 p-2 sm:p-3"
            onClick={handlePrevious}
          >
            <ChevronLeft className="h-6 w-6 sm:h-8 sm:w-8" />
            {/* <p className=" text-5xl">&lt;</p> */}
          </div>

          {/* Thumbnails */}
          <div className="flex-1 overflow-hidden">
            <div
              ref={thumbnailsRef}
              className="flex space-x-2 sm:space-x-4 px-4 sm:px-8 overflow-x-auto scrollbar-hide"
            >
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedIndex(index);
                    scrollToThumbnail(index);
                  }}
                  className={`relative aspect-square w-16 sm:w-20 lg:w-24 flex-shrink-0 cursor-pointer border-2 ${selectedIndex === index
                      ? "border-primary"
                      : "border-transparent"
                    }`}
                >
                  <Image
                    src={image?.url || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4="}
                    alt={`Product thumbnail ${index + 1}`}
                    fill
                    sizes="64px"
                    loading={index < 3 ? "eager" : "lazy"}
                    className="object-contain p-1 sm:p-2"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Next Button */}
          <div
            className="absolute  right-2 sm:-right-5 z-10 flex items-center justify-center cursor-pointer  p-2 sm:p-3 "
            onClick={handleNext}
          >
            <ChevronRight className="h-6 w-6 sm:h-8 sm:w-8" />
            {/* <p className="text-5xl">&gt;</p> */}
          </div>
        </div>
      </div>

      {/* Full-screen Modal Carousel */}
      <ImageModalCarousel
        images={images}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialIndex={selectedIndex}
      />
    </div>
  );
}
