"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { staticCategories } from "@/data/staticCategories";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AVAILABLE_ICONS } from "@/lib/icons";
import { DECORATION_METHOD_OPTIONS, PRICE_RANGE_OPTIONS, PriceRangeOption } from "@/lib/filterOptions";
import { DualRangeSlider } from "./DualRangeSlider";

const PRICE_SLIDER_MAX = 100;

const categoryIcons: Record<string, string> = {
  Apparel: "/image/Shop-by-category/clothing-rack.svg",
  Headwear: "/image/Shop-by-category/hat-cowboy-side.svg",
  Bags: "/image/Shop-by-category/shopping-bag.svg",
  Drinkware: "/image/Shop-by-category/water-bottle.svg",
  Merch: "/image/Shop-by-category/box-open.svg",
  "Eco-Products": "/image/Shop-by-category/hand-holding-seeding.svg",
  Tech: "/image/Shop-by-category/computer-speaker.svg",
  Office: "/image/Shop-by-category/chair-office.svg",
  Outdoor: "/image/Shop-by-category/tents.svg",
  Tradeshows: "/image/Shop-by-category/leader-speech.svg",
};

export function FilterSidebar({
  selectedStyle,
  selectedRange: _selectedRange,
  selectedCategory,
  selectedSubSubcategory,
  onStyleSelect,
  onRangeSelect: _onRangeSelect,
  onCategorySelect,
  onSubSubcategorySelect,
  selectedBudgetCategory,
  onBudgetCategorySelect,
  selectedColor,
  onColorSelect,
  selectedIcons = [],
  onIconToggle,
  selectedDecorations = [],
  onDecorationToggle,
  decorationOptions = DECORATION_METHOD_OPTIONS,
  brandOptions = [],
  selectedBrands = [],
  onBrandToggle,
  priceRanges = PRICE_RANGE_OPTIONS,
  selectedPriceRange,
  onPriceRangeSelect,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  decorationCounts = {},
  brandCounts = {},
  iconCounts = {},
}: any) {
  const [hoverStyle, setHoverStyle] = useState<string | undefined>(undefined);
  const [hoverRange, setHoverRange] = useState<string | undefined>(undefined);
  const [hoverSubSubcategory, setHoverSubSubcategory] = useState<string | undefined>(undefined);
  const [showMoreColors, setShowMoreColors] = useState(true);
  const [localPriceMin, setLocalPriceMin] = useState(priceMin?.toString() || '');
  const [localPriceMax, setLocalPriceMax] = useState(priceMax?.toString() || '');
  const [isMaxUnlimited, setIsMaxUnlimited] = useState(priceMax === undefined);
  const [availableColors, setAvailableColors] = useState<Array<{ name: string; hex: string }>>([]);

  useEffect(() => {
    setLocalPriceMin(priceMin?.toString() || '');
    setLocalPriceMax(priceMax?.toString() || '');
    setIsMaxUnlimited(priceMax === undefined);
  }, [priceMin, priceMax]);

  // Fetch colors from API (only colors set in ADMIN)
  useEffect(() => {
    const fetchColors = async () => {
      try {
        const response = await fetch('/api/colors?isActive=true');
        if (response.ok) {
          const colors = await response.json();
          // Transform API colors to match the expected format
          const formattedColors = colors
            .filter((color: any) => color.isActive)
            .map((color: any) => {
              // Normalize hexCode - ensure it has # prefix
              let hex = color.hexCode || '';
              if (hex && !hex.startsWith('#')) {
                hex = `#${hex}`;
              }
              return {
                name: color.name,
                hex: hex
              };
            })
            .filter((color: any) => color.hex && color.hex.length >= 4); // Only include colors with valid hex codes
          setAvailableColors(formattedColors);
        }
      } catch (error) {
        console.error('Error fetching colors:', error);
        // Fallback to empty array if API fails
        setAvailableColors([]);
      }
    };
    fetchColors();
  }, []);

  // Only use the main categories from staticCategories
  const mainCategories = staticCategories.filter(cat => [
    "Apparel",
    "Headwear",
    "Bags",
    "Drinkware",
    "Merch",
    "Eco-Products",
    "Tech",
    "Office",
    "Outdoor",
    "Tradeshows"
  ].includes(cat.categoryName));

  // Find the selected main category object
  const selectedMainCategory = mainCategories.find(cat => cat.categoryName === selectedCategory);

  // Find the selected subcategory object
  const selectedSubcategory = selectedMainCategory?.subcategories?.find(subcat => subcat.categoryName === selectedStyle);

  return (
    <div className="space-y-4 p-6 bg-newsecondary rounded-lg">

      {/* Categories Section */}
      <div>
        {!selectedCategory ? (
          // Show all categories when none is selected
          <>
            <h2 className="font-bold mb-2 text-newprimary text-center mx-auto">
              Select Product Category
            </h2>
            <div className="flex flex-col gap-2 pb-3 mb-2">
              {mainCategories.map((cat) => (
                <button
                  key={cat.categoryName}
                  className={`group w-full flex items-center relative text-newprimary text-xs font-bold border-2 rounded-full py-1.5 px-3 transition-colors border-newprimary text-newprimary hover:text-white hover:bg-[#05172d] hover:border-[#05172d]`}
                  onClick={() => onCategorySelect(cat.categoryName)}
                  style={{ justifyContent: 'flex-start' }}
                >
                  <span className="flex items-center absolute left-3 top-1/2 -translate-y-1/2">
                    <Image
                      src={categoryIcons[cat.categoryName] || "/image/Shop-by-category/placeholder.svg"}
                      height={20}
                      width={20}
                      alt={cat.categoryName}
                      className="group-hover:invert"
                    />
                  </span>
                  <span className="w-full text-left pl-8 text-xs font-bold pointer-events-none">
                    {cat.categoryName}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : !selectedStyle ? (
          // Show selected category + subcategories when category is selected but no subcategory
          <>
            <h2 className="font-bold mb-2 text-newprimary text-center mx-auto text-[15px]">Selected Product Category</h2>
            <div className="flex flex-col gap-2 pb-3 border-b-2 border-white mb-2">
              <button
                className={`group w-full flex items-center relative text-white bg-[#05172d] border-[#05172d] text-xs font-bold border-2 rounded-full py-1.5 px-3 transition-colors`}
                onClick={() => onCategorySelect(undefined)}
                style={{ justifyContent: 'flex-start' }}
              >
                <span className="flex items-center absolute left-3 top-1/2 -translate-y-1/2">
                  <Image
                    src={categoryIcons[selectedCategory] || "/image/Shop-by-category/placeholder.svg"}
                    height={20}
                    width={20}
                    alt={selectedCategory}
                    className="invert"
                  />
                </span>
                <span className="w-full text-left pl-8 text-xs font-bold pointer-events-none">
                  {selectedCategory}
                </span>
                <span className="flex items-center absolute right-3 top-1/2 -translate-y-1/2 text-white hover:text-red-400 text-lg font-bold">
                  ×
                </span>
              </button>
            </div>

            <h2 className="font-bold mb-2 text-newprimary text-center mx-auto text-[15px]">Choose Product Type</h2>
            <div className="space-y-2 pb-3 mb-2">
              {(selectedMainCategory?.subcategories || []).map((subcat) => (
                <button
                  key={subcat.categoryName}
                  className={`w-full text-xs font-bold border-2 rounded-full py-1.5 flex items-center transition-colors relative border-newprimary ${selectedStyle === subcat.categoryName
                    ? 'text-white bg-[#05172d] border-[#05172d]'
                    : 'text-newprimary hover:text-white hover:bg-[#05172d] hover:border-[#05172d]'
                    }`}
                  onClick={() => onStyleSelect(subcat.categoryName)}
                  onMouseOver={() => setHoverStyle(subcat.categoryName)}
                  onMouseLeave={() => setHoverStyle(undefined)}
                >
                  <span className={`flex-1 text-left px-4 ${selectedStyle === subcat.categoryName ? 'font-bold' : ''}`}>
                    {subcat.categoryName}
                  </span>
                </button>
              ))}
            </div>

            {selectedSubcategory?.subcategories && selectedSubcategory.subcategories.length > 0 && (
              <div>
                <div className="space-y-1 pb-3 mb-2">
                  {selectedSubcategory.subcategories.map((subSubcat) => (
                    <button
                      key={subSubcat.categoryName}
                      className={`w-full text-xs py-1 flex items-center transition-colors relative ${selectedSubSubcategory === subSubcat.categoryName
                        ? 'font-bold text-[#05172d]'
                        : 'text-gray-700 hover:text-[#05172d]'
                        }`}
                      onClick={() => onSubSubcategorySelect && onSubSubcategorySelect(subSubcat.categoryName)}
                      onMouseOver={() => setHoverSubSubcategory(subSubcat.categoryName)}
                      onMouseLeave={() => setHoverSubSubcategory(undefined)}
                    >
                      <span className={`flex-1 text-left px-4 ${selectedSubSubcategory === subSubcat.categoryName ? 'font-bold' : 'font-normal'}`}>
                        {subSubcat.categoryName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2 pb-2">
              <button
                className={`group w-full flex items-center relative text-white bg-[#05172d] border-[#05172d] text-xs font-bold border-2 rounded-full py-1.5 px-3 transition-colors`}
                onClick={() => onCategorySelect(undefined)}
                style={{ justifyContent: 'flex-start' }}
              >
                <span className="flex items-center absolute left-3 top-1/2 -translate-y-1/2">
                  <Image
                    src={categoryIcons[selectedCategory] || "/image/Shop-by-category/placeholder.svg"}
                    height={20}
                    width={20}
                    alt={selectedCategory}
                    className="invert"
                  />
                </span>
                <span className="w-full text-left pl-8 text-xs font-bold pointer-events-none">
                  {selectedCategory}
                </span>
                <span className="flex items-center absolute right-3 top-1/2 -translate-y-1/2 text-white hover:text-red-400 text-lg font-bold">
                  ×
                </span>
              </button>
            </div>

            <div className="space-y-2 pb-1">
              <button
                className={`w-full text-newprimary text-xs font-bold border-2 border-newprimary rounded-full py-1.5 flex items-center transition-colors relative`}
                onClick={() => onStyleSelect(undefined)}
              >
                <span className="flex-1 text-left px-4 font-bold">
                  {selectedStyle}
                </span>
                <span className="absolute right-2 text-newprimary hover:text-red-400 text-lg font-bold">
                  ×
                </span>
              </button>
            </div>

            {selectedSubcategory?.subcategories && selectedSubcategory.subcategories.length > 0 && (
              <div>
                <div className="space-y-1 pb-3 mb-2">
                  {selectedSubcategory.subcategories.map((subSubcat) => (
                    <button
                      key={subSubcat.categoryName}
                      className={`w-full text-xs py-1 flex items-center transition-colors relative ${selectedSubSubcategory === subSubcat.categoryName
                        ? 'font-bold text-[#05172d]'
                        : 'text-gray-700 hover:text-[#05172d]'
                        }`}
                      onClick={() => onSubSubcategorySelect && onSubSubcategorySelect(subSubcat.categoryName)}
                      onMouseOver={() => setHoverSubSubcategory(subSubcat.categoryName)}
                      onMouseLeave={() => setHoverSubSubcategory(undefined)}
                    >
                      <span className={`flex-1 text-left px-4 ${selectedSubSubcategory === subSubcat.categoryName ? 'font-bold' : 'font-normal'}`}>
                        {subSubcat.categoryName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="h-[2px] w-full bg-white" />

      <h2 className="font-bold text-newprimary">
        FILTER BY:
      </h2>
      <Accordion type="multiple" defaultValue={["range"]}>
        <AccordionItem value="range">
          <AccordionTrigger>Range</AccordionTrigger>
          <AccordionContent>
            <div className="pb-3 gap-1 grid grid-cols-3 mb-2">
              <button
                className={`group w-full py- flex flex-col items-center justify-center text-xs border-2 py-1.5 border-newprimary rounded-full ${selectedBudgetCategory === "Premium" ? "bg-newprimary text-white" :
                  hoverRange === "Premium" ? "bg-newprimary bg-opacity-70 text-white" : "border-newprimary"
                  }`}
                onClick={() => onBudgetCategorySelect("Premium")}
                onMouseOver={() => setHoverRange("Premium")}
                onMouseLeave={() => setHoverRange(undefined)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-gem-icon lucide-gem"
                >
                  <path d="M6 3h12l4 6-10 13L2 9Z" />
                  <path d="M11 3 8 9l4 13 4-13-3-6" />
                  <path d="M2 9h20" />
                </svg>
                <p className="text-center text-[8px] leading-tight font-bold mt-2">
                  PREMIUM
                </p>
              </button>
              <button
                className={`group w-full py- flex flex-col items-center justify-center text-xs border-2 py-1.5 border-newprimary rounded-full ${selectedBudgetCategory === "Best Value" ? "bg-newprimary text-white" :
                  hoverRange === "Best Value" ? "bg-newprimary bg-opacity-70 text-white" : "border-newprimary"
                  }`}
                onClick={() => onBudgetCategorySelect("Best Value")}
                onMouseOver={() => setHoverRange("Best Value")}
                onMouseLeave={() => setHoverRange(undefined)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-thumbs-up-icon lucide-thumbs-up"
                >
                  <path d="M7 10v12" />
                  <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                </svg>
                <p className="text-center text-[8px] leading-tight font-bold mt-2">
                  BEST VALUE
                </p>
              </button>
              <button
                className={`group w-full py- flex flex-col items-center justify-center text-xs border-2 py-1.5 border-newprimary rounded-full ${selectedBudgetCategory === "Budget Friendly" ? "bg-newprimary text-white" :
                  hoverRange === "Budget Friendly" ? "bg-newprimary bg-opacity-70 text-white" : "border-newprimary"
                  }`}
                onClick={() => onBudgetCategorySelect("Budget Friendly")}
                onMouseOver={() => setHoverRange("Budget Friendly")}
                onMouseLeave={() => setHoverRange(undefined)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-piggy-bank-icon lucide-piggy-bank"
                >
                  <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z" />
                  <path d="M2 9v1c0 1.1.9 2 2 2h1" />
                  <path d="M16 11h.01" />
                </svg>
                <p className="text-center text-[8px] leading-tight font-bold mt-2">
                  BUDGET FRIENDLY
                </p>
              </button>
            </div>
            <button
              className="w-full text-xs text-newprimary mb-2"
              onClick={() => onBudgetCategorySelect("")}
            >
              Clear Range Filter
            </button>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="colour">
          <AccordionTrigger>Colour</AccordionTrigger>
          <AccordionContent>
            <div className="mb-3 py-2 px-1">
              <div className="grid grid-cols-6 gap-2 mb-2">
                {availableColors.map((color) => (
                  <button
                    key={color.hex}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onColorSelect) {
                        onColorSelect(selectedColor === color.hex ? undefined : color.hex);
                      }
                    }}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${selectedColor === color.hex
                      ? 'scale-110 ring-2 ring-[#FF6B03] ring-offset-1'
                      : 'border-newprimary hover:scale-110'
                      }`}
                    style={{
                      backgroundColor: color.hex?.toLowerCase() === '#ffffff' || color.hex?.toLowerCase() === '#fff' ? '#ffffff' : color.hex,
                      borderColor: color.hex?.toLowerCase() === '#ffffff' || color.hex?.toLowerCase() === '#fff' ? '#ccc' : undefined
                    }}
                    title={color.name}
                  />
                ))}
              </div>
              {selectedColor && (
                <p>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onColorSelect) {
                        onColorSelect(undefined);
                      }
                    }}
                    className="mt-2 text-xs text-newprimary hover:underline"
                  >
                    Clear Color Filter
                  </button>
                </p>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 overflow-hidden">
              <div className="flex items-end gap-1.5 flex-nowrap overflow-hidden">
                <div className="flex flex-col w-[98px] shrink-0 min-w-0">
                  <label className="text-xs font-semibold text-gray-700 mb-1 whitespace-nowrap">Price Min.</label>
                  <div className="flex items-center border border-gray-300 rounded bg-white overflow-hidden">
                    <span className="text-xs px-1.5 text-gray-600 shrink-0">$</span>
                    <input
                      type="number"
                      value={localPriceMin}
                      onChange={(e) => {
                        const value = e.target.value;
                        const numValue = value ? parseFloat(value) : 0;
                        if (!isNaN(numValue) && numValue >= 0) {
                          const max = parseFloat(localPriceMax) || 100;
                          if (numValue <= max) {
                            setLocalPriceMin(value);
                          }
                        } else if (value === '') {
                          setLocalPriceMin('');
                        }
                      }}
                      className="w-full min-w-0 border-0 outline-none px-1 py-1 text-xs focus:ring-0"
                      placeholder="0"
                      step="0.01"
                      min="0"
                      maxLength={6}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-center h-[42px] pt-4 shrink-0 px-0.5">
                  <span className="text-xs text-gray-600">to</span>
                </div>
                <div className="flex flex-col w-[98px] shrink-0 min-w-0">
                  <label className="text-xs font-semibold text-gray-700 mb-1 whitespace-nowrap">Price Max.</label>
                  <div className="flex items-center border border-gray-300 rounded bg-white overflow-hidden">
                    <span className="text-xs px-1.5 text-gray-600 shrink-0">$</span>
                    <input
                      type="number"
                      value={localPriceMax}
                      onChange={(e) => {
                        const value = e.target.value;
                        const numValue = value ? parseFloat(value) : 100;
                        if (!isNaN(numValue) && numValue >= 0) {
                          const min = parseFloat(localPriceMin) || 0;
                          if (numValue >= min) {
                            setLocalPriceMax(value);
                            setIsMaxUnlimited(false);
                          }
                        } else if (value === '') {
                          setLocalPriceMax('');
                          setIsMaxUnlimited(true);
                        }
                      }}
                      className="w-full min-w-0 border-0 outline-none px-1 py-1 text-xs focus:ring-0"
                      placeholder="0"
                      step="0.01"
                      min="0"
                      maxLength={6}
                    />
                  </div>
                </div>
              </div>
              <div className="py-3">
                <div className="relative -mx-1 px-1">
                  <DualRangeSlider
                    min={0}
                    max={PRICE_SLIDER_MAX}
                    value={[
                      parseFloat(localPriceMin) || 0,
                      isMaxUnlimited
                        ? PRICE_SLIDER_MAX
                        : Math.min(parseFloat(localPriceMax) || PRICE_SLIDER_MAX, PRICE_SLIDER_MAX)
                    ]}
                    onChange={([min, max]) => {
                      setLocalPriceMin(min.toString());
                      setLocalPriceMax(max.toString());
                      setIsMaxUnlimited(max === PRICE_SLIDER_MAX);
                    }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-600">
                  <span>$0</span>
                  <span>$100+</span>
                </div>
              </div>
              <button
                className="w-full bg-[#05172d] text-white rounded-full px-4 py-2 text-xs font-bold hover:bg-[#0a2545] transition-colors"
                onClick={() => {
                  if (onPriceMinChange && onPriceMaxChange) {
                    const parsedMin = localPriceMin ? parseFloat(localPriceMin) : undefined;
                    const parsedMax = localPriceMax ? parseFloat(localPriceMax) : undefined;
                    const resolvedMin = parsedMin !== undefined && !isNaN(parsedMin) ? parsedMin : undefined;
                    const resolvedMax = isMaxUnlimited
                      ? undefined
                      : parsedMax !== undefined && !isNaN(parsedMax)
                        ? parsedMax
                        : undefined;
                    onPriceMinChange(resolvedMin);
                    onPriceMaxChange(resolvedMax);
                  }
                }}
              >
                Apply
              </button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <Accordion type="multiple" defaultValue={[]}>
        {decorationOptions && decorationOptions.length > 0 && (
          <AccordionItem value="decoration">
            <AccordionTrigger>Decoration</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {decorationOptions.map((methodName: string) => {
                  const isSelected = selectedDecorations.includes(methodName);
                  const count = decorationCounts[methodName] || 0;
                  if (count === 0 && !isSelected) return null;
                  return (
                    <label
                      key={methodName}
                      className="flex items-center gap-2 cursor-pointer py-1"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onDecorationToggle && onDecorationToggle(methodName)}
                        className="w-4 h-4 accent-[#05172d]"
                      />
                      <span className={`text-xs flex-1 ${isSelected ? 'font-bold text-[#05172d]' : 'text-gray-700'}`}>
                        {methodName}
                      </span>
                      <span className="text-xs text-gray-500">[{count}]</span>
                    </label>
                  );
                })}
                {selectedDecorations.length > 0 && (
                  <button
                    className="text-xs text-newprimary mt-2"
                    onClick={() => onDecorationToggle && onDecorationToggle(null)}
                  >
                    Clear Decoration Filter
                  </button>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
        {brandOptions && brandOptions.length > 0 && (
          <AccordionItem value="brand">
            <AccordionTrigger>Brand</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {brandOptions.map((brand: any) => {
                  const isActive = selectedBrands.includes(brand.slug);
                  const count = brandCounts[brand.slug] || brand.productCount || 0;
                  return (
                    <label
                      key={brand._id || brand.slug}
                      className="flex items-center gap-2 cursor-pointer py-1"
                    >
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => onBrandToggle && onBrandToggle(brand.slug)}
                        className="w-4 h-4 accent-[#05172d]"
                      />
                      <span className={`text-xs flex-1 ${isActive ? 'font-bold text-[#05172d]' : 'text-gray-700'}`}>
                        {brand.name}
                      </span>
                      <span className="text-xs text-gray-500">[{count}]</span>
                    </label>
                  );
                })}
                {selectedBrands.length > 0 && (
                  <button
                    className="text-xs text-newprimary mt-2"
                    onClick={() => onBrandToggle && onBrandToggle(null)}
                  >
                    Clear Brand Filter
                  </button>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
      <Accordion type="multiple" defaultValue={[]} className="mt-6">
        <AccordionItem value="highlights">
          <AccordionTrigger>Product Highlights</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {AVAILABLE_ICONS.map((icon) => {
                const isActive = selectedIcons.includes(icon.id);
                const count = iconCounts[icon.id] || 0;
                let displayName = icon.name;
                if (icon.id === "turnaround-24h") displayName = "24H Production Time";
                else if (icon.id === "turnaround-3d") displayName = "3 Days Production Time";
                else if (icon.id === "turnaround-5d") displayName = "5 Days Production Time";
                else if (icon.id === "turnaround-10d") displayName = "10 Days Production Time";
                const isWideIcon = ['turnaround-3d', 'turnaround-5d', 'turnaround-10d', 'new-items'].includes(icon.id);
                return (
                  <label
                    key={icon.id}
                    className="flex items-center gap-2 cursor-pointer py-1"
                  >
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={() => onIconToggle && onIconToggle(icon.id)}
                      className="w-4 h-4 accent-[#05172d] flex-shrink-0"
                    />
                    <span className="flex items-center justify-center text-newprimary flex-shrink-0 w-8">
                      <icon.svg height={isWideIcon ? 20 : 20} className={isWideIcon ? "" : "w-5 h-5"} />
                    </span>
                    <span className={`text-xs flex-1 ${isActive ? 'font-bold text-[#05172d]' : 'text-gray-700'}`}>
                      {displayName}
                    </span>
                    <span className="text-xs text-gray-500 flex-shrink-0">[{count}]</span>
                  </label>
                );
              })}
              {selectedIcons.length > 0 && (
                <button
                  className="text-xs text-newprimary mt-2"
                  onClick={() => onIconToggle && onIconToggle(null)}
                >
                  Clear Highlight Filter
                </button>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
