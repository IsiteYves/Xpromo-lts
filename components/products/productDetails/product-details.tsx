"use client";

import { Textarea } from "@/components/ui/textarea";
import { ProductCarousel } from "./product-carousel";
import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "@/redux/slices/cartSlice";
import { finalProducts } from "@/data/products"; // Import finalProducts
import Image from 'next/image'; // Import Image component
import { RelatedProducts } from './RelatedProducts'; // Import RelatedProducts component
import { AVAILABLE_ICONS, Icons } from "@/lib/icons"; // Import available icons
import { Label } from "@/components/ui/label";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Make sure to import Select components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Zap, Palette, Phone, Star, Package, Clock, ChevronDown, ChevronUp, Send, Loader2, Plus, Minus, X, Info, MailQuestionIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

// Define a type for your product based on finalProducts structure
type Product = typeof finalProducts[0];

// Define specific types
type PriceTier = { quantity: number; price: number; };
type ProductImage = { url: string; altText: string; position: number; };

type ProductProps = {
  product: {
    id: string; _id: string; sku: string; name: string; description: string; price: number;
    images: ProductImage[]; brand?: string; moqMin?: number; moqMax?: number; specifications?: string;
    priceTiers?: PriceTier[]; rushPrice?: number; decorationPrice?: number;
    colors?: any[]; icons?: any[]; shippingInformation?: string;
  };
};

export function ProductDetails({ product }: ProductProps) {
  const router = useRouter();
  const [productCount, setProductCount] = useState(1);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [sInstruction, setSInstruction] = useState("");
  const [moqValue, setMoqValue] = useState(10); // Default to 10
  // String input to allow free typing without immediate clamping
  const [moqInput, setMoqInput] = useState(String(10));
  const [selectedTab, setSelectedTab] = useState('description');
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]); // State for related products with explicit type
  // NEW: State for selected color and the images to display
  const [selectedColorIndex, setSelectedColorIndex] = useState<number | null>(null);
  const [colorImages, setColorImages] = useState<{ url: string; altText: string; position: number }[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  // NEW: State for rush and decoration options
  const [rushEnabled, setRushEnabled] = useState(false);
  // NEW: State to track multiple selected decorations
  const [selectedDecorations, setSelectedDecorations] = useState<Array<{ id: string, methodIndex: string, positions: number }>>([]);
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  // Form states for modals
  const [mockupForm, setMockupForm] = useState({ name: "", email: "", phone: "", message: "", company: "", color: "blue", quantity: 50, logoFile: null as File | null });
  const [sampleForm, setSampleForm] = useState({ name: "", email: "", phone: "", address: "", company: "", color: "blue", quantity: 50 });
  const [customRequestForm, setCustomRequestForm] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSampleDialogOpen, setIsSampleDialogOpen] = useState(false);
  const [isMockupDialogOpen, setIsMockupDialogOpen] = useState(false);

  const dispatch = useDispatch();

  // Use default data if no product is provided (fallback)
  const {
    id, _id, sku, name = "Product Name", description = "No description available",
    price = 0, images = [], brand, moqMin = 1, moqMax = 2000,
    specifications, priceTiers = [], rushPrice = 0, decorationPrice = 0
  } = product || {};

  // Extract attributes and SEO from product (may not exist in older products)
  const attributes = (product as any)?.attributes || [];
  const seo = (product as any)?.seo || {};
  const decorationMethods = (product as any)?.decorationMethods || [];
  const productionTime = (product as any)?.productionTime || 10;
  const rushProductionTime = (product as any)?.rushProductionTime || 3;
  const contactNumber = (product as any)?.contactNumber || "";
  const faqs = (product as any)?.faqs || [];

  // Calculate slider min/max - handle both products with priceTiers and older products without
  const sliderMin = priceTiers && priceTiers.length > 0
    ? Math.min(...priceTiers.map((tier: any) => tier.quantity))
    : (moqMin && typeof moqMin === 'number' && moqMin > 0 ? moqMin : 1);
  const sliderMax = priceTiers && priceTiers.length > 0
    ? Math.max(...priceTiers.map((tier: any) => tier.quantity))
    : (moqMax && typeof moqMax === 'number' && moqMax > 0 && moqMax > sliderMin ? moqMax : (sliderMin + 999));
  const effectiveMoqMin = moqMin && typeof moqMin === 'number' && moqMin > 0 ? moqMin : 1;

  useEffect(() => {
    const initialValue = priceTiers && priceTiers.length > 0
      ? priceTiers[0].quantity
      : (moqMin && typeof moqMin === 'number' && moqMin > 0 ? moqMin : 1);
    if (moqValue !== initialValue) {
      setMoqValue(initialValue);
      setMoqInput(String(initialValue));
    }
  }, [id]);

  // NEW: Update color images when product or selected color changes
  useEffect(() => {
    const colors = (product as any)?.colors || [];
    if (colors.length > 0 && selectedColorIndex !== null && colors[selectedColorIndex]?.images) {
      setColorImages(colors[selectedColorIndex].images);
      setSelectedImageIndex(0); // Reset to first image when color changes
    } else {
      // Fallback to main product images if no colors defined or no color selected
      setColorImages(images?.map((img: any, index: number) => ({
        url: typeof img === 'string' ? img : (img?.url || "/images/product-placeholder.jpg"),
        altText: `Product image ${index + 1}`,
        position: index
      })) || []);
    }
  }, [product, selectedColorIndex, images]);

  // NEW: Dynamic price calculation logic
  const calculatePrice = () => {
    let basePricePerUnit = price;

    // Check price tiers to find the correct price for the current quantity
    if (priceTiers.length > 0) {
      // Sort tiers from highest quantity to lowest to find the first match
      const sortedTiers = [...priceTiers].sort((a, b) => b.quantity - a.quantity);
      const applicableTier = sortedTiers.find(tier => moqValue >= tier.quantity);
      if (applicableTier) {
        basePricePerUnit = applicableTier.price;
      }
    }

    let finalPricePerUnit = basePricePerUnit;

    // Add rush fee if enabled
    if (rushEnabled && rushPrice > 0) {
      finalPricePerUnit += rushPrice;
    }

    // NEW: Add decoration prices for all selected decorations
    selectedDecorations.forEach((decoration) => {
      const decorationIndex = parseInt(decoration.methodIndex);
      if (decorationIndex >= 0 && decorationMethods[decorationIndex]) {
        finalPricePerUnit += decorationMethods[decorationIndex].price;
      }
    });

    return finalPricePerUnit * moqValue;
  };

  // Get the active tier index based on current quantity
  const getActiveTierIndex = () => {
    if (!priceTiers || priceTiers.length === 0) return -1;

    // Sort tiers from highest to lowest quantity to find the applicable tier
    const sortedTiers = [...priceTiers].sort((a, b) => b.quantity - a.quantity);
    const activeTier = sortedTiers.find(tier => moqValue >= tier.quantity);

    if (activeTier) {
      // Find the index in the original unsorted array
      return priceTiers.findIndex(tier => tier.quantity === activeTier.quantity);
    }

    return -1;
  };

  const handleAddToCart = () => {
    let basePricePerUnit = price;
    if (priceTiers.length > 0) {
      const sortedTiers = [...priceTiers].sort((a, b) => b.quantity - a.quantity);
      const applicableTier = sortedTiers.find(tier => moqValue >= tier.quantity);
      if (applicableTier) {
        basePricePerUnit = applicableTier.price;
      }
    }

    const finalPricePerUnit = calculatePrice() / moqValue;

    const colors = (product as any)?.colors || [];
    const selectedColor = selectedColorIndex !== null && colors[selectedColorIndex]
      ? colors[selectedColorIndex]
      : null;

    const productData = {
      id: _id || id,
      name,
      images: selectedColor?.images || images,
      price: basePricePerUnit,
      basePrice: basePricePerUnit,
      finalPricePerUnit: finalPricePerUnit,
      quantity: moqValue,
      specialInstruction: sInstruction,
      rushEnabled: rushEnabled,
      rushPrice: rushPrice,
      selectedColor: selectedColor ? {
        name: selectedColor.name,
        hexCode: selectedColor.hexCode,
      } : null,
      selectedDecorations: selectedDecorations.map(dec => ({
        ...dec,
        name: decorationMethods[parseInt(dec.methodIndex)]?.name,
        price: decorationMethods[parseInt(dec.methodIndex)]?.price,
      })),
      priceTiers: priceTiers,
    };
    dispatch(addToCart(productData as any));
    toast.success(`${name} added to your quote!`);
  };

  // Function to select random related products (excluding the current product)
  const selectRelatedProducts = () => {
    const filteredProducts = finalProducts.filter(item => item.id !== product.id && (item as any)._id !== product._id);
    const shuffled = filteredProducts.sort(() => 0.5 - Math.random());
    setRelatedProducts(shuffled.slice(0, 4));
  };

  // Calculate delivery date
  const calculateDeliveryDate = () => {
    const days = rushEnabled ? rushProductionTime : productionTime;
    const date = new Date();
    let businessDaysAdded = 0;

    while (businessDaysAdded < days) {
      date.setDate(date.getDate() + 1);
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        businessDaysAdded++;
      }
    }

    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  // Call selectRelatedProducts on component mount or when product changes
  useEffect(() => {
    selectRelatedProducts();
  }, [id]); // Re-select if product ID changes

  const handleMockupSubmit = async () => {
    if (!mockupForm.name || !mockupForm.email) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: mockupForm.name,
          email: mockupForm.email,
          phone: mockupForm.phone || "Not provided",
          company: mockupForm.company || "Not provided",
          message: `Visual Mock-up Request for ${name} (SKU: ${sku})\nColor: ${mockupForm.color}\nQuantity: ${mockupForm.quantity}\n\n${mockupForm.message || ""}`,
          source: "Visual Mock-up Request",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.details || "Failed to send request");
      }

      toast.success("Mock-up request sent successfully!");
      setMockupForm({ name: "", email: "", phone: "", message: "", company: "", color: "blue", quantity: 50, logoFile: null });
      setIsMockupDialogOpen(false);
      setTimeout(() => {
        router.push("/thankyou");
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || "Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSampleSubmit = async () => {
    if (!sampleForm.name || !sampleForm.email || !sampleForm.address) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sampleForm.name,
          email: sampleForm.email,
          phone: sampleForm.phone || "Not provided",
          company: sampleForm.company || "Not provided",
          message: `Sample Request for ${name} (SKU: ${sku})\nColor: ${sampleForm.color}\nQuantity: ${sampleForm.quantity}\nShipping Address: ${sampleForm.address}`,
          source: "Sample Request",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.details || "Failed to send request");
      }

      toast.success("Sample request sent successfully!");
      setSampleForm({ name: "", email: "", phone: "", address: "", company: "", color: "blue", quantity: 50 });
      setIsSampleDialogOpen(false);
      setTimeout(() => {
        router.push("/thankyou");
      }, 2000);
    } catch (error: any) {
      toast.error(error.message || "Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomRequestSubmit = async () => {
    // Validate required fields
    const errors: Record<string, string> = {};

    if (!customRequestForm.name.trim()) errors.name = "Name is required";
    if (!customRequestForm.company.trim()) errors.company = "Company is required";
    if (!customRequestForm.phone.trim()) errors.phone = "Phone is required";
    if (!customRequestForm.email.trim()) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(customRequestForm.email)) errors.email = "Please enter a valid email";
    if (!customRequestForm.message.trim()) errors.message = "Message is required";

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    try {
      // Prepare email data (same as contact page)
      const emailData = {
        name: customRequestForm.name,
        company: customRequestForm.company,
        phone: customRequestForm.phone,
        email: customRequestForm.email,
        message: customRequestForm.message,
        submissionDate: new Date()
      };

      // Send email via API route (same as contact page)
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...emailData,
          emailType: "contact" // To differentiate from quote submissions
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMessage = result.error || result.details || "Failed to send message";
        throw new Error(errorMessage);
      }

      // Success
      setCustomRequestForm({
        name: "",
        company: "",
        phone: "",
        email: "",
        message: ""
      });
      setFormErrors({});

      toast.success("Custom request sent successfully! We'll get back to you soon.");

      setTimeout(() => {
        router.push("/thankyou");
      }, 2000);

    } catch (error: any) {
      console.error("Custom request submission error:", error);
      toast.error(error.message || "An error occurred while sending your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="container mx-auto px-2 sm:px-4 md:px-6 py-4 sm:py-8 max-w-full space-y-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-8">
        <div className="w-full h-fit md:sticky md:top-0">
          <ProductCarousel
            images={colorImages.length > 0 ? colorImages : images?.map((img: any, index: number) => ({
              url: typeof img === 'string' ? img : (img?.url || "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4="),
              altText: `Product image ${index + 1}`,
              position: index
            })) || [{
              url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=",
              altText: "Product placeholder",
              position: 0
            }]}
            selectedIndex={selectedImageIndex}
            onIndexChange={setSelectedImageIndex}
          />
        </div>

        <div className="rounded-lg mt-2 space-y-3 p-2 sm:p-4 md:px-6 md:py-8">


          {/* Main Title */}
          <h1 className="text-3xl font-bold tracking-tight lg:text-4xl">
            {seo.h1 || name}
          </h1>
          <div className="flex justify-between items-center">
            <div>
              {/* Brand, Icons, Price Row */}
              <div className="flex items-center gap-4 flex-wrap">
                {product?.brand && (
                  <a
                    href={`/brands/${(product?.brand as any)?.slug || (typeof product?.brand === 'string' ? product.brand.toLowerCase().replace(/\s+/g, '-') : 'brand')}`}
                    className="hover:scale-110 transition-transform font-semibold flex items-center gap-1"
                  >
                    By <span className="text-blue-500 underline">{(product?.brand as any).name || (typeof product?.brand === 'string' ? product?.brand : 'Brand')}</span>
                  </a>
                )}
                <span className="text-sm font-medium">SKU: <span className="ml-2">{sku}</span></span>
              </div>
              {/* Product Icons - Display under product name */}
              {(product as any).icons && (product as any).icons.length > 0 && (
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {(product as any).icons.map((iconId: string) => {
                    const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);
                    if (!iconData) return null;
                    return (
                      <div key={iconId} className="relative group">
                        <Link
                          href={`/icons/${iconId}`}
                          className="h-7 flex items-center cursor-pointer hover:text-primaryOrange hover:scale-105 transition-all"
                        >
                          <iconData.svg />
                        </Link>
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
            </div>
            <span className={cn("text-2xl font-bold transition-all", { "text-primaryOrange text-3xl": rushEnabled })}>${(calculatePrice() / moqValue).toFixed(2)}</span>
          </div>

          <div className="bg-newsecondary p-6 rounded-3xl space-y-4">
            {/* Color Swatches */}
            {(product as any).colors && (product as any).colors.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold">Color:</h3>
                <div className="flex gap-2 flex-wrap">
                  {(product as any).colors.map((color: any, index: number) => {
                    const isWhite = color.hexCode?.toLowerCase() === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff';
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedColorIndex(selectedColorIndex === index ? null : index)}
                        className={`group relative w-7 h-7 rounded-full border-2 transition-all ${selectedColorIndex === index ? 'border-[#FF6B03] scale-110' : 'border-newprimary'} ${isWhite ? 'bg-white' : ''}`}
                        style={{ backgroundColor: isWhite ? '#ffffff' : color.hexCode }}
                        title={color.name}
                      >
                        <span className="absolute bg-newprimary px-1 rounded-md text-white -bottom-6 left-1/2 transform -translate-x-1/2 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                          {color.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {/* {selectedColorIndex === null && (
                  <p className="text-xs text-gray-500 mt-1">Click a color to view its images</p>
                )} */}
              </div>
            )}


            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
              <h2 className="font-bold text-base sm:text-lg">Quantity:</h2>
              <div className="flex items-center border-2 border-newprimary bg-white rounded-full px-2 sm:px-4 w-full sm:w-auto">
                <button
                  onClick={() => {
                    const nv = Math.max(sliderMin, moqValue - 1);
                    setMoqValue(nv);
                    setMoqInput(String(nv));
                  }}
                  className="px-2 sm:px-3 text-2xl sm:text-3xl text-newprimary hover:bg-gray-100 rounded-l-full transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  value={moqInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "" || /^\d+$/.test(value)) {
                      setMoqInput(value);
                    }
                  }}
                  onBlur={(e) => {
                    const val = e.target.value;
                    let num = parseInt(val as string);
                    if (isNaN(num) || val === "") {
                      num = sliderMin;
                    }
                    if (num < sliderMin) num = sliderMin;
                    if (num > sliderMax) num = sliderMax;
                    setMoqValue(num);
                    setMoqInput(String(num));
                  }}
                  className="text-lg sm:text-xl font-semibold w-20 sm:w-24 bg-transparent text-center border-0 focus:outline-none focus:ring-2 focus:ring-newprimary rounded px-1 sm:px-2 py-1"
                  min={sliderMin}
                />
                <button
                  onClick={() => {
                    const nv = Math.min(sliderMax, moqValue + 1);
                    setMoqValue(nv);
                    setMoqInput(String(nv));
                  }}
                  className="px-2 sm:px-3 text-2xl sm:text-3xl text-newprimary hover:bg-gray-100 rounded-r-full transition-colors"
                >
                  +
                </button>
              </div>
            </div>


            <div className="flex items-center gap-2 sm:gap-4">
              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{sliderMin}</span>
              <input
                type="range"
                min={sliderMin}
                max={sliderMax}
                step={1}
                value={Math.min(Math.max(moqValue, sliderMin), sliderMax)}
                onChange={e => {
                  const nv = parseInt(e.target.value);
                  if (!isNaN(nv) && nv >= sliderMin && nv <= sliderMax) {
                    setMoqValue(nv);
                    setMoqInput(String(nv));
                  }
                }}
                onInput={e => {
                  const nv = parseInt((e.target as HTMLInputElement).value);
                  if (!isNaN(nv) && nv >= sliderMin && nv <= sliderMax) {
                    setMoqValue(nv);
                    setMoqInput(String(nv));
                  }
                }}
                className="flex-1 cursor-pointer"
              />
              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{sliderMax}+</span>
            </div>


            {/* Price Table - Only based on price tier brackets */}
            {priceTiers && priceTiers.length > 0 && (() => {
              // Calculate total decoration price
              let totalDecorationPrice = 0;
              selectedDecorations.forEach((decoration) => {
                const decorationIndex = parseInt(decoration.methodIndex);
                if (decorationIndex >= 0 && decorationMethods[decorationIndex]) {
                  totalDecorationPrice += decorationMethods[decorationIndex].price;
                }
              });

              // Calculate total number of columns
              const totalColumns = priceTiers.length;
              const columnWidth = 100 / totalColumns;

              return (
                <div className={cn("border-2 border-[#05172D] overflow-hidden rounded-lg", { "border-primaryOrange": rushEnabled })}>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse cursor-pointer table-fixed" style={{ minWidth: '100%' }}>
                      <colgroup>
                        {priceTiers.map((_, index) => (
                          <col key={`col-${index}`} style={{ width: `${columnWidth}%` }} />
                        ))}
                      </colgroup>
                      <tbody>
                        {/* Quantity Row */}
                        <tr>
                          {priceTiers.map((tier: any, index: number) => {
                            const isActive = getActiveTierIndex() === index;
                            return (
                              <td
                                key={`moq-${tier.quantity}`}
                                className={cn(`p-1.5 sm:p-2 text-center border border-[#05172D] text-xs sm:text-sm font-[520] transition-colors cursor-pointer ${isActive ? rushEnabled ? "bg-primaryOrange text-white" : 'bg-[#05172D] text-white' : rushEnabled ? 'text-[#FF6B03]' : 'text-[#05172D]'}`, { "border-primaryOrange": rushEnabled })}
                                onClick={() => {
                                  setMoqValue(tier.quantity);
                                  setMoqInput(String(tier.quantity));
                                }}
                              >
                                {tier.quantity}{index == (priceTiers?.length - 1) && "+"}
                              </td>
                            );
                          })}
                        </tr>
                        {/* Price Row - Includes rush and decoration prices */}
                        <tr>
                          {priceTiers.map((tier: any, index: number) => {
                            const isActive = getActiveTierIndex() === index;
                            // Calculate final price per unit for this tier
                            let finalPricePerUnit = tier.price;
                            if (rushEnabled && rushPrice > 0) {
                              finalPricePerUnit += rushPrice;
                            }
                            finalPricePerUnit += totalDecorationPrice;

                            return (
                              <td
                                key={`price-${tier.quantity}`}
                                className={cn(`p-1.5 sm:p-2 text-center border border-[#05172D] text-xs sm:text-sm font-bold transition-colors cursor-pointer ${isActive ? rushEnabled ? "bg-primaryOrange text-white" : 'bg-[#05172D] text-white' : rushEnabled ? 'text-[#FF6B03]' : 'text-[#05172D]'}`, { "border-primaryOrange": rushEnabled })}
                                onClick={() => {
                                  setMoqValue(tier.quantity);
                                  setMoqInput(String(tier.quantity));
                                }}
                              >
                                ${finalPricePerUnit.toFixed(2)}
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* Rush Option (remains the same) */}

            {rushPrice > 0 && (
              <div className="flex items-center justify-between flex-wrap">
                <button onClick={() => setRushEnabled(!rushEnabled)} className={cn("flex gap-5 items-center border-2 border-[#FF6B03] rounded-xl px-3 transition-colors", { "bg-white": rushEnabled })}>
                  <span className="font-bold text-xl text-[#FF6B03]">RUSH IT</span>
                  <img src="/images/ship.png" alt="ship icon" className="h-6 object-contain" />
                </button>

                {productionTime > 0 && <p className="text-xs"> Order today and get it by <span className={cn("text-blue-800 underline text-sm font-semibold transition-all", { "text-primaryOrange font-bold": rushEnabled })}>{calculateDeliveryDate()}</span></p>}
              </div>
            )}

            {/* NEW: Multiple Decoration Panels */}
            {decorationMethods.length > 0 && (
              <div className="space-y-4">
                {/* <Label className="font-semibold">Decoration Methods</Label> */}

                {/* Existing Decoration Panels */}
                {selectedDecorations.map((decoration) => (
                  <div key={decoration.id} className="rounded-2xl p-3 border-2 border-newprimary relative">
                    {/* Close Button */}
                    <button
                      onClick={() => {
                        setSelectedDecorations(selectedDecorations.filter(d => d.id !== decoration.id));
                      }}
                      className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 transition-colors"
                      aria-label="Remove decoration"
                    >
                      <img src="/cross.png" alt="cross icon" className="h-4 object-contain" />
                    </button>

                    <div className="mb-2 mr-7 flex flex-row sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                      <div className="flex items-center gap-2">
                        <label className="font-bold text-gray-800 text-sm sm:text-base">Decoration Method:</label>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="relative flex-1 min-w-0">
                          <Select
                            value={decoration.methodIndex}
                            onValueChange={(value) => {
                              setSelectedDecorations(selectedDecorations.map(d =>
                                d.id === decoration.id ? { ...d, methodIndex: value } : d
                              ));
                            }}
                          >
                            <SelectTrigger className="w-full bg-white border-2 border-gray-800 h-7 rounded-full px-2 sm:px-4 flex items-center justify-between font-medium text-gray-800 hover:bg-gray-50 transition-colors text-xs sm:text-sm">
                              <SelectValue placeholder="Select a decoration method" />
                            </SelectTrigger>
                            <SelectContent>
                              {decorationMethods.map((method: any, index: number) => (
                                <SelectItem key={index} value={index.toString()}>
                                  {method.name} (+${method.price.toFixed(2)})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Icons.questionMark fill="#05172d" color="white" width={20} className="!text-white flex-shrink-0" />
                      </div>
                    </div>

                    {/* Positions Section */}
                    {/* <div className="mb-2 grid grid-cols-[auto_1fr_auto] items-center w-full">
                      <label className="font-bold text-gray-800 justify-self-start">Positions:</label>

                      <div className="flex items-center justify-center gap-2 justify-self-center">
                        <div className="flex bg-white h-7 rounded-full border-2 border-newprimary items-center gap-2 px-1">
                          <button
                            onClick={() => {
                              setSelectedDecorations(selectedDecorations.map(d =>
                                d.id === decoration.id ? { ...d, positions: Math.max(1, d.positions - 1) } : d
                              ));
                            }}
                            className="w-10 h-10 text-newprimary font-bold text-lg"
                          >−</button>

                          <input
                            type="number"
                            value={decoration.positions}
                            onChange={(e) => {
                              const newPositions = Math.max(1, parseInt(e.target.value) || 1);
                              setSelectedDecorations(selectedDecorations.map(d =>
                                d.id === decoration.id ? { ...d, positions: newPositions } : d
                              ));
                            }}
                            className="w-16 h-full text-center font-bold text-gray-800 bg-transparent border-0 text-lg"
                            min="1"
                          />

                          <button
                            onClick={() => {
                              setSelectedDecorations(selectedDecorations.map(d =>
                                d.id === decoration.id ? { ...d, positions: d.positions + 1 } : d
                              ));
                            }}
                            className="w-10 h-10 text-newprimary font-bold text-lg"
                          >+</button>
                        </div>
                      </div>
                    </div> */}


                    {(() => {
                      const decorationIndex = parseInt(decoration?.methodIndex);
                      const selectedDecoration = decorationIndex >= 0 ? decorationMethods[decorationIndex] : null;
                      return selectedDecoration && selectedDecoration?.details ? (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
                          <div className="text-xs sm:text-sm whitespace-pre-line break-words">
                            {selectedDecoration?.details}
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>
                ))}

                {/* Add More Decorations Button */}
                <button
                  onClick={() => {
                    const newId = String(Date.now());
                    setSelectedDecorations([...selectedDecorations, { id: newId, methodIndex: "0", positions: 1 }]);
                  }}
                  className="flex items-center w-fit justify-center gap-2 px-2 text-sm border-2 border-newprimary rounded-full font-semibold text-gray-800 hover:bg-blue-50 transition-colors"
                >
                  <Plus size={16} strokeWidth={5} />
                  <span>ADD LOGO</span>
                </button>
              </div>
            )}

            {/* Special Instructions */}
            <div>
              <h3 className="font-semibold mb-2">Special Instructions:</h3>
              <Textarea
                value={sInstruction}
                onChange={(e) => setSInstruction(e.target.value)}
                placeholder="Print position, Colours, different quantities and sizes etc."
                className="min-h-[80px] bg-white rounded-xl text-newprimary text-sm"
              />
            </div>

            <div className="border-t pt-4">
              <span className="mb-2 block">Total:</span>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-5 mb-2">
                <span className="text-2xl sm:text-3xl font-bold whitespace-nowrap">
                  ${calculatePrice().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} + GST
                </span>
                <p className="text-xs sm:text-[0.62rem] max-w-full sm:max-w-52 break-words">
                  A detailed quotation including freight, official artwork, and confirmation of stock availability will be provided. No payment is required at this stage.
                </p>
              </div>

              <div className="w-full h-1 bg-newprimary my-4"></div>

              <Button
                onClick={handleAddToCart}
                className="w-full bg-[#FF6B03] hover:bg-[#FF6B03]/90 text-white text-lg py-6 rounded-md"
              >
                ADD TO QUOTE
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <Dialog open={isMockupDialogOpen} onOpenChange={setIsMockupDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full text-sm sm:text-lg border-2 border-newprimary bg-transparent hover:bg-white py-2 sm:py-3">
                    Get Visual Mock-up
                  </Button>
                </DialogTrigger>
                <DialogTitle className="sr-only">Get visual Mockup</DialogTitle>
                <DialogContent className="max-w-xl p-0 rounded-3xl sm:rounded-3xl">
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleMockupSubmit(); }}
                    className="bg-gradient-to-br from-blue-200 to-blue-300 rounded-3xl p-8 w-full shadow-2xl"
                  >
                    <h2 className="text-2xl font-bold text-slate-800 mb-8">Visual Mock-up Request</h2>

                    {/* Color Selector */}
                    {(product as any).colors && (product as any).colors.length > 0 && (
                      <div className="mb-8 flex justify-between items-center">
                        <label className="block text-sky-700 font-semibold">Choose Colour:</label>
                        <div className="relative flex items-center">
                          <select
                            value={mockupForm.color}
                            onChange={(e) => setMockupForm({ ...mockupForm, color: e.target.value })}
                            className="w-full min-w-60 h-7 bg-white text-sky-800 rounded-lg px-4 appearance-none font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          >
                            {(product as any).colors.map((c: any) => (
                              <option key={c.name} value={c.name.toLowerCase()}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 pointer-events-none" />
                        </div>
                      </div>
                    )}

                    {/* Quantity Selector */}
                    <div className="mb-8 flex justify-between items-center">
                      <label className="block text-sky-700 font-semibold">How many do you plan to order?</label>
                      <div className="inline-flex h-7 items-center gap-3 bg-white rounded-full px-5 py-2 border-2 border-slate-800">
                        <button
                          type="button"
                          onClick={() => setMockupForm({ ...mockupForm, quantity: Math.max(1, mockupForm.quantity - 1) })}
                          className="p-1 hover:bg-slate-100 rounded-full transition"
                        >
                          <Minus className="w-4 h-4 text-sky-800" />
                        </button>
                        <span className="text-sky-800 font-bold w-12 text-center">{mockupForm.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setMockupForm({ ...mockupForm, quantity: mockupForm.quantity + 1 })}
                          className="p-1 hover:bg-slate-100 rounded-full transition"
                        >
                          <Plus className="w-4 h-4 text-sky-800" />
                        </button>
                      </div>
                    </div>

                    {/* Logo Upload */}
                    <div className="mb-8">
                      <label className="block w-full border-2 border-dashed border-slate-500 rounded-xl p-8 text-center cursor-pointer hover:bg-blue-100 transition">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setMockupForm({ ...mockupForm, logoFile: e.target.files?.[0] || null })}
                          className="hidden"
                        />
                        <div className="text-slate-700 font-semibold">{mockupForm.logoFile?.name || "Upload your logo"}</div>
                      </label>
                    </div>

                    {/* Name and Company */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Name</label>
                        <input
                          type="text"
                          value={mockupForm.name}
                          onChange={(e) => setMockupForm({ ...mockupForm, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full h-7 bg-white text-newprimary text-sm rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Company</label>
                        <input
                          type="text"
                          value={mockupForm.company}
                          onChange={(e) => setMockupForm({ ...mockupForm, company: e.target.value })}
                          placeholder="Your company"
                          className="w-full h-7 bg-white text-newprimary text-sm rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                    </div>

                    {/* Phone and Email */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Phone Number</label>
                        <input
                          type="tel"
                          value={mockupForm.phone}
                          onChange={(e) => setMockupForm({ ...mockupForm, phone: e.target.value })}
                          placeholder="Your phone"
                          className="w-full h-7 bg-white text-newprimary text-sm rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Business Email</label>
                        <input
                          type="email"
                          value={mockupForm.email}
                          onChange={(e) => setMockupForm({ ...mockupForm, email: e.target.value })}
                          placeholder="Your email"
                          className="w-full h-7 bg-white text-newprimary text-sm rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          required
                        />
                      </div>
                    </div>

                    {/* Design Requirements */}
                    <div className="mb-8">
                      <label className="block text-sky-700 font-semibold mb-2">Design Requirements</label>
                      <textarea
                        value={mockupForm.message}
                        onChange={(e) => setMockupForm({ ...mockupForm, message: e.target.value })}
                        placeholder="Tell us about your design requirements..."
                        className="w-full bg-white text-newprimary text-sm rounded-lg px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[100px]"
                      />
                    </div>

                    {/* Submit and Privacy */}
                    <div className="flex items-center justify-between gap-4">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-8 py-2.5 rounded-full transition"
                      >
                        {isSubmitting ? "Sending..." : "SUBMIT"}
                      </Button>
                      <a href="#" className="text-xs text-slate-600 hover:text-slate-800 underline">
                        View our Sample and Privacy Policy for more details
                      </a>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={isSampleDialogOpen} onOpenChange={setIsSampleDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full text-sm sm:text-lg border-2 border-newprimary bg-transparent hover:bg-white py-2 sm:py-3">
                    Request Sample
                  </Button>
                </DialogTrigger>
                <DialogTitle className="sr-only">Request sample</DialogTitle>
                <DialogContent className="max-w-xl p-0 rounded-3xl sm:rounded-3xl">
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleSampleSubmit(); }}
                    className="bg-gradient-to-br from-blue-200 to-blue-300 rounded-3xl p-8 w-full shadow-2xl"
                  >
                    <h2 className="text-2xl font-bold text-slate-800 mb-8">Sample Request</h2>

                    {/* Color Selector */}
                    {(product as any).colors && (product as any).colors.length > 0 && (
                      <div className="mb-8 flex items-center justify-between">
                        <label className="block text-sky-700 font-semibold">Choose Colour:</label>
                        <div className="relative flex items-center">
                          <select
                            value={sampleForm.color}
                            onChange={(e) => setSampleForm({ ...sampleForm, color: e.target.value })}
                            className="w-full min-w-60 h-7 bg-white text-sky-800 rounded-lg px-4 appearance-none font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          >
                            {(product as any).colors.map((c: any) => (
                              <option key={c.name} value={c.name.toLowerCase()}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 pointer-events-none" />
                        </div>
                      </div>
                    )}

                    {/* Quantity Selector */}
                    <div className="mb-8 flex items-center justify-between">
                      <label className="block text-sky-700 font-semibold">How many do you plan to order?</label>
                      <div className="inline-flex items-center h-7 gap-3 bg-white rounded-full px-5 py-2 border-2 border-slate-800">
                        <button
                          type="button"
                          onClick={() => setSampleForm({ ...sampleForm, quantity: Math.max(1, sampleForm.quantity - 1) })}
                          className="text-sky-800 font-bold px-2 hover:bg-slate-100 rounded transition"
                        >
                          −
                        </button>
                        <span className="text-sky-800 font-bold w-12 text-center">{sampleForm.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setSampleForm({ ...sampleForm, quantity: sampleForm.quantity + 1 })}
                          className="text-sky-800 font-bold px-2 hover:bg-slate-100 rounded transition"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Name and Company */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Name</label>
                        <input
                          type="text"
                          value={sampleForm.name}
                          onChange={(e) => setSampleForm({ ...sampleForm, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full bg-white h-7 text-sm rounded-full text-slate-800 px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Company</label>
                        <input
                          type="text"
                          value={sampleForm.company}
                          onChange={(e) => setSampleForm({ ...sampleForm, company: e.target.value })}
                          placeholder="Your company"
                          className="w-full bg-white h-7 text-sm rounded-full text-slate-800 px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                    </div>

                    {/* Phone and Email */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Phone Number</label>
                        <input
                          type="tel"
                          value={sampleForm.phone}
                          onChange={(e) => setSampleForm({ ...sampleForm, phone: e.target.value })}
                          placeholder="Your phone"
                          className="w-full bg-white h-7 text-sm rounded-full text-slate-800 px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sky-700 font-semibold mb-2">Business Email</label>
                        <input
                          type="email"
                          value={sampleForm.email}
                          onChange={(e) => setSampleForm({ ...sampleForm, email: e.target.value })}
                          placeholder="Your email"
                          className="w-full bg-white h-7 text-sm rounded-full text-slate-800 px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                          required
                        />
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="mb-8">
                      <label className="block text-sky-700 font-semibold mb-2">Delivery Address</label>
                      <input
                        type="text"
                        value={sampleForm.address}
                        onChange={(e) => setSampleForm({ ...sampleForm, address: e.target.value })}
                        placeholder="Your delivery address"
                        className="w-full bg-white h-7 text-sm rounded-full text-slate-800 px-4 py-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                        required
                      />
                    </div>

                    {/* Submit and Privacy */}
                    <div className="flex items-center justify-between gap-4">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-8 py-2.5 rounded-full transition"
                      >
                        {isSubmitting ? "Sending..." : "SUBMIT"}
                      </Button>
                      <a href="#" className="text-xs text-slate-600 hover:text-slate-800 underline">
                        View our Sample and Privacy Policy for more details
                      </a>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="w-full h-[2px] bg-white mt-4" />
            <p> Questions? Contact Our Experts</p>
            <div className="mt-6 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold">{contactNumber || "02 8014 3214"}</span>
              <span> Hours: Mon - Fri | 9am - 5pm</span>
            </div>
          </div>

          {/* Promo Banner */}
          {/* <div className="bg-[#05172d] rounded-full py-3 px-6 text-center">
            <span className="text-white font-semibold text-lg">
              Order Now & Get 100 Branded Pens FREE!
            </span>
          </div> */}
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 py-8 bg-gray-50 overflow-x-hidden">
        <div className="container mx-auto max-w-full">
          <div className="flex flex-wrap sm:flex-nowrap border-b overflow-x-auto">
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'description' ? 'border-b-4 border-[#05172d] text-[#05172d]' : 'text-gray-500'}`}
              onClick={() => setSelectedTab('description')}
            >
              Description
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'specifications' ? 'border-b-4 border-[#05172d] text-[#05172d]' : 'text-gray-500'}`}
              onClick={() => setSelectedTab('specifications')}
            >
              Specifications
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'reviews' ? 'border-b-4 border-[#05172d] text-[#05172d]' : 'text-gray-500'}`}
              onClick={() => setSelectedTab('reviews')}
            >
              Reviews
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'shipping' ? 'border-b-4 border-[#05172d] text-[#05172d]' : 'text-gray-500'}`}
              onClick={() => setSelectedTab('shipping')}
            >
              Shipping Info
            </button>
          </div>

          <div className="mt-8 p-6 rounded-lg">
            {selectedTab === 'description' && (
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap">{description}</p>
              </div>
            )}

            {selectedTab === 'specifications' && (
              <div className="prose max-w-none">
                {specifications ? (
                  <div className="whitespace-pre-wrap">{specifications}</div>
                ) : (
                  <p>No specifications available.</p>
                )}
              </div>
            )}

            {selectedTab === 'reviews' && (
              <div className="text-center py-8">
                <p className="mb-4">Share your experience with this product!</p>
                <a
                  href="https://form.jotform.com/251545018131346"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-6 py-3 bg-newprimary text-white rounded-full hover:bg-newprimary/90 transition-colors"
                >
                  LEAVE A REVIEW
                </a>
              </div>
            )}

            {selectedTab === 'shipping' && (
              <div className="prose max-w-none">
                {(product as any).shippingInformation ? (
                  <div className="whitespace-pre-wrap">{(product as any).shippingInformation}</div>
                ) : (
                  <p>No shipping information available.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FAQs SECTION */}
      {faqs && faqs.length > 0 && (
        <div className="w-full px-4 py-8">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-newprimary">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq: any, index: number) => (
                <div key={index} className="border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                    className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-semibold text-left text-newprimary">{faq.question}</span>
                    {expandedFAQ === index ? (
                      <ChevronUp className="w-5 h-5 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 flex-shrink-0" />
                    )}
                  </button>
                  {expandedFAQ === index && (
                    <div className="p-4 bg-gray-50 border-t">
                      <p className="text-gray-700 whitespace-pre-wrap">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


      <div className="w-full px-4 sm:px-6 py-12 bg-gradient-to-r from-[#07182d] to-[#0a2545]">
        <div className="container mx-auto max-w-2xl text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 px-2">Have Questions or Special Requirements?</h2>
          <p className="mb-6 px-2">Our team is here to help you find the perfect promotional products for your needs.</p>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-[#FF6B03] hover:bg-[#e55d02] text-white px-4 sm:px-8 py-4 sm:py-6 text-base sm:text-lg max-w-full mx-auto">
                Submit Custom Request
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Submit Custom Request</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold ml-2">Name *</label>
                    <Input
                      className={`bg-white rounded-full ${formErrors.name ? "border-red-500" : ""}`}
                      value={customRequestForm.name}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, name: e.target.value })}
                    />
                    {formErrors.name && (
                      <p className="text-red-500 text-xs mt-1 ml-2">{formErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-bold ml-2">Company *</label>
                    <Input
                      className={`bg-white rounded-full ${formErrors.company ? "border-red-500" : ""}`}
                      value={customRequestForm.company}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, company: e.target.value })}
                    />
                    {formErrors.company && (
                      <p className="text-red-500 text-xs mt-1 ml-2">{formErrors.company}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold ml-2">Phone *</label>
                    <Input
                      className={`bg-white rounded-full ${formErrors.phone ? "border-red-500" : ""}`}
                      type="tel"
                      value={customRequestForm.phone}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, phone: e.target.value })}
                    />
                    {formErrors.phone && (
                      <p className="text-red-500 text-xs mt-1 ml-2">{formErrors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-bold ml-2">Business Email *</label>
                    <Input
                      className={`bg-white rounded-full ${formErrors.email ? "border-red-500" : ""}`}
                      type="email"
                      value={customRequestForm.email}
                      onChange={(e) => setCustomRequestForm({ ...customRequestForm, email: e.target.value })}
                    />
                    {formErrors.email && (
                      <p className="text-red-500 text-xs mt-1 ml-2">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold ml-2">Message *</label>
                  <Textarea
                    className={`bg-white rounded-3xl resize-none h-32 ${formErrors.message ? "border-red-500" : ""}`}
                    value={customRequestForm.message}
                    onChange={(e) => setCustomRequestForm({ ...customRequestForm, message: e.target.value })}
                  />
                  {formErrors.message && (
                    <p className="text-red-500 text-xs mt-1 ml-2">{formErrors.message}</p>
                  )}
                </div>

                <Button
                  className="w-56 mx-auto block rounded-full bg-gray-800 font-bold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  onClick={handleCustomRequestSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      SENDING...
                    </div>
                  ) : (
                    "SUBMIT"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {/* RELATED PRODUCTS section - moved to its own component */}
      <RelatedProducts currentProductId={product._id || product.id} />
    </>
  );
}