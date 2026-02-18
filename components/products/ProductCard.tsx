'use client'
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { addToCart } from "@/redux/slices/cartSlice";
import { MessageSquare } from "lucide-react";
import { AVAILABLE_ICONS } from "@/lib/icons"; // Import available icons

interface Product {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  moqMin?: number;
  moqMax?: number;
  images?: { url: string }[] | string[];
  categories?: { _id: string; name: string; slug?: string }[];
  slug?: string;
  icons?: string[]; // Add icons field
  [key: string]: any; // For other properties that may exist
}

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
  linkHref?: string;
  selectedColorHex?: string | null;
  priority?: boolean;
}

export function ProductCard({
  product,
  showAddToCart = false,
  linkHref,
  selectedColorHex,
  priority = false
}: ProductCardProps) {
  const dispatch = useDispatch();
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();

  // Generate link href if not provided
  const getProductLink = () => {
    if (linkHref) return linkHref;

    // Use the first category slug if available, otherwise fallback
    const categorySlug = product.categories?.[0]?.slug || 'products';
    return `/categories/${categorySlug}/${product._id}`;
  };

  // Normalize hex color for comparison
  const normalizeHex = (hex: string) => {
    if (!hex) return '';
    return hex.replace(/^#/, '').toLowerCase().trim();
  };

  // Get color-specific images if color filter is active
  const getColorImages = () => {
    if (!selectedColorHex || !product.colors || !Array.isArray(product.colors)) {
      return null;
    }

    const normalizedFilterHex = normalizeHex(selectedColorHex);
    const matchingColor = product.colors.find((color: any) => {
      const colorHex = normalizeHex(color.hexCode || '');
      return colorHex === normalizedFilterHex;
    });

    return matchingColor?.images || null;
  };

  // Get image URL from various possible formats
  const getImageUrl = (index: number = 0) => {
    // First, try to get color-specific images if color filter is active
    const colorImages = getColorImages();
    const imagesToUse = colorImages || product.images;

    if (!imagesToUse || imagesToUse.length === 0) {
      return "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=";
    }

    if (index >= imagesToUse.length) {
      index = 0; // Fallback to first image
    }

    const image = imagesToUse[index];
    if (typeof image === 'string') {
      return image;
    }
    return image?.url || '/placeholder.svg';
  };

  // Check if second image exists (using color images if available)
  const colorImages = getColorImages();
  const imagesToUse = colorImages || product.images;
  const hasSecondImage = imagesToUse && imagesToUse.length > 1;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      images: product.images || [],
      quantity: 1
    }));
  };

  const handleQuickQuote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Add to cart/quote (same as "Add to Quote" button)
    dispatch(addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      images: product.images || [],
      quantity: 1
    }));
  };

  return (
    <div className="bg-white rounded-lg border border-[#05172d] flex flex-col w-full hover:shadow-lg transition-shadow">
      <Link href={getProductLink()}>
        {/* Square image container */}
        <div
          className="w-full aspect-square relative overflow-hidden rounded-t-lg"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Image
            src={getImageUrl(0)}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            loading={priority ? "eager" : "lazy"}
            priority={priority}
            className={`object-contain transition-opacity duration-300 ${isHovered && hasSecondImage ? 'opacity-0' : 'opacity-100'}`}
          />
          {hasSecondImage && (
            <Image
              src={getImageUrl(1)}
              alt={`${product.name} - alternate view`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              loading="lazy"
              className={`object-contain transition-opacity duration-300 absolute inset-0 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            />
          )}
          <button
            onClick={handleQuickQuote}
            className="absolute top-2 left-2 px-2 py-1 bg-[#FF6B03] text-white text-[10px] font-bold rounded-full flex items-center gap-1 hover:bg-[#e55d02] transition-colors shadow-sm z-10"
          >
            <MessageSquare className="w-3 h-3" />
            Quick Quote
          </button>
          {/* Cart button overlay */}
          {showAddToCart && (
            <button
              onClick={handleAddToCart}
              className="absolute top-2 right-2 w-6 h-6 bg-white border border-[#05172d] rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-sm z-10"
            >
              <Image
                src="/cart.png"
                alt="Add to cart"
                width={12}
                height={12}
                className="object-contain"
              />
            </button>
          )}
        </div>

        {/* Content section with padding */}
        <div className="p-3 flex-1 flex flex-col">
          <div className="min-h-[72px] overflow-hidden">
            <h3 className="text-left font-semibold text-[17px] leading-tight mb-2 text-[#05172d] line-clamp-3">
              {product.name}
            </h3>
          </div>
          {product.icons && product.icons.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {product.icons.map((iconId: string) => {
                const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);
                if (!iconData) return null;
                const isWideIcon = ['turnaround-3d', 'turnaround-5d', 'turnaround-10d', 'new-items'].includes(iconId);
                return (
                  <div key={iconId} className="relative group">
                    <button
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        router.push(`/icons/${iconId}`);
                      }}
                      className={`flex items-center justify-center rounded-full shadow-sm transition-all duration-200 hover:scale-110 focus-visible:scale-110 hover:text-[#FF6B03] ${isWideIcon ? 'h-7 px-1' : 'h-7 w-7'}`}
                    >
                      <iconData.svg height={isWideIcon ? 16 : undefined} />
                    </button>
                    <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50">
                      <div className="bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap relative">
                        {iconData.name}
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full w-0 h-0 border-l-[6px] border-r-[6px] border-b-[6px] border-transparent border-b-black"></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pricing section */}
          <div className="text-left mb-2">
            <div className="relative">
              <span className="price-with-from text-[#07182d] text-sm font-medium">
                ${product.price?.toFixed(2) || '0.00'}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="ml-2 text-xs text-gray-500 line-through">
                  ${product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Minimum quantity - Use minimum from price tier brackets if available */}
            <div className="text-[10px] text-gray-600 mt-1">
              MIN QTY: {
                product.priceTiers && Array.isArray(product.priceTiers) && product.priceTiers.length > 0
                  ? Math.min(...product.priceTiers.map((tier: any) => tier.quantity))
                  : (product.moqMin || 100)
              }
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mt-2">
            {product.tags && product.tags.length > 0 && (
              <>
                {product.tags.slice(0, 3).map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="text-[9px] bg-gray-100 text-gray-700 border border-slate-600 px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
                {product.tags.length > 3 && (
                  <span className="text-[9px] text-gray-500">
                    +{product.tags.length - 3}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
