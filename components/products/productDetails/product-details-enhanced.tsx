"use client";

import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "@/redux/slices/cartSlice";
import Image from 'next/image';
import { RelatedProducts } from './RelatedProducts';
import { ProductCarousel } from './product-carousel';
import {
  Zap,
  Palette,
  Phone,
  Star,
  Package,
  Clock,
  ChevronDown,
  ChevronUp,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Make sure to import Select components
import { useRouter } from "next/navigation";

interface ProductDetailsEnhancedProps {
  product: any;
}

export function ProductDetailsEnhanced({ product }: ProductDetailsEnhancedProps) {
  const [productCount, setProductCount] = useState(1);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [sInstruction, setSInstruction] = useState("");
  const [moqValue, setMoqValue] = useState(10);
  // Keep a string input state so users can type freely without being clamped
  const [moqInput, setMoqInput] = useState(String(10));
  const [selectedTab, setSelectedTab] = useState('specifications');
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [rushEnabled, setRushEnabled] = useState(false);
  // NEW: State to track the selected decoration method
  const [selectedDecorationIndex, setSelectedDecorationIndex] = useState<string>("-1"); // -1 means no decoration
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const router = useRouter();

  // Form states for modals
  const [mockupForm, setMockupForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sampleForm, setSampleForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();

  // Destructure product data
  const {
    _id,
    id = _id,
    sku = "",
    name = "Product Name",
    description = "No description available",
    price = 0,
    compareAtPrice,
    stock = 0,
    rating = 0,
    images = [],
    brand = "",
    category = {},
    specifications = "",
    shippingInformation = "",
    moqMin = 10,
    moqMax = 1000,
    colors = [],
    priceTiers = [],
    rushPrice = 0,
    decorationPrice = 0,
    decorationMethods = [], // ADD THIS
    productionTime = 10,
    rushProductionTime = 3,
    contactNumber = "",
    faqs = [],
  } = product || {};

  const effectiveMoqMin = moqMin && moqMax && moqMin < moqMax ? moqMin : 10;
  const effectiveMoqMax = moqMin && moqMax && moqMin < moqMax ? moqMax : 1000;

  // Sticky scroll handler

  useEffect(() => {
    // initialize both numeric value and input string when product or min changes
    setMoqValue(effectiveMoqMin);
    setMoqInput(String(effectiveMoqMin));
  }, [effectiveMoqMin, id]);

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

  // Calculate price based on quantity and selected tiers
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

    // NEW: Add decoration price based on selection
    const decorationIndex = parseInt(selectedDecorationIndex);
    if (decorationIndex >= 0 && decorationMethods[decorationIndex]) {
      finalPricePerUnit += decorationMethods[decorationIndex].price;
    }

    return finalPricePerUnit * moqValue;
  };

  // Get the active tier index based on current quantity
  const getActiveTierIndex = () => {
    if (!priceTiers || priceTiers.length === 0) return -1;

    // Sort tiers from highest to lowest quantity to find the applicable tier
    const sortedTiers = [...priceTiers].sort((a, b) => b.quantity - a.quantity);
    const activeTier = sortedTiers.find((tier: any) => moqValue >= tier.quantity);

    if (activeTier) {
      // Find the index in the original unsorted array
      return priceTiers.findIndex((tier: any) => tier.quantity === activeTier.quantity);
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
    const decorationIndex = parseInt(selectedDecorationIndex);

    const productData = {
      id: id || _id,
      name,
      images,
      price: basePricePerUnit,
      basePrice: basePricePerUnit,
      finalPricePerUnit: finalPricePerUnit,
      quantity: moqValue,
      specialInstruction: sInstruction,
      rushEnabled: rushEnabled,
      rushPrice: rushPrice,
      selectedDecorations: decorationIndex >= 0 && decorationMethods[decorationIndex] ? [{
        id: decorationMethods[decorationIndex].name || 'decoration',
        methodIndex: selectedDecorationIndex,
        positions: 1,
        name: decorationMethods[decorationIndex].name,
        price: decorationMethods[decorationIndex].price,
      }] : [],
      priceTiers: priceTiers,
    };
    dispatch(addToCart(productData as any));
    toast.success(`${name} added to your quote!`);
  };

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
          ...mockupForm,
          message: `Visual Mock-up Request for ${name} (SKU: ${sku})\n\n${mockupForm.message}`,
          source: "Visual Mock-up Request",
        }),
      });

      if (response.ok) {
        toast.success("Mock-up request sent successfully!");
        setMockupForm({ name: "", email: "", phone: "", message: "" });
        setTimeout(() => {
          router.push('/thankyou');
        }, 2000);
      } else {
        throw new Error("Failed to send request");
      }
    } catch (error) {
      toast.error("Failed to send request. Please try again.");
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
          ...sampleForm,
          message: `Sample Request for ${name} (SKU: ${sku})\nShipping Address: ${sampleForm.address}`,
          source: "Sample Request",
        }),
      });

      if (response.ok) {
        toast.success("Sample request sent successfully!");
        setSampleForm({ name: "", email: "", phone: "", address: "" });
        setTimeout(() => {
          router.push('/thankyou');
        }, 2000);
      } else {
        throw new Error("Failed to send request");
      }
    } catch (error) {
      toast.error("Failed to send request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle color selection and image change
  const handleColorSelect = (colorIndex: number) => {
    setSelectedColor(colorIndex);
    // Reset to first image when color changes
    setSelectedImageIndex(0);
  };

  // Get images based on selected color or fallback to main images
  const getCurrentImages = () => {
    if (colors && colors.length > 0 && selectedColor !== null && colors[selectedColor]?.images && colors[selectedColor].images.length > 0) {
      // Show images from selected color
      return colors[selectedColor].images.map((img: any) => img.url);
    } else {
      // Fallback to main product images
      return images && images.length > 0
        ? images.map((img: any) => typeof img === 'string' ? img : img.url)
        : ["/placeholder.svg"];
    }
  };

  const currentImages = getCurrentImages();

  return (
    <>
      <div className="container mx-auto px-4 sm:px-6 py-8 max-w-full">
        <div className="grid md:grid-cols-2 gap-8">
          <div className='md:sticky md:top-44 md:h-fit'>
            <ProductCarousel
              images={currentImages.map((img: string, index: number) => ({
                url: img || "/placeholder.svg",
                altText: `Product image ${index + 1}`,
                position: index
              }))}
              selectedIndex={selectedImageIndex}
              onIndexChange={setSelectedImageIndex}
            />
          </div>

          {/* RIGHT SIDE - Product Info (Sticky) */}
          <div className={``}>
            <div className="space-y-4">
              {/* Product Name */}
              <h1 className="text-3xl font-bold">{name}</h1>

              {/* Brand, Icons, Price Row */}
              <div className="flex items-center gap-4 flex-wrap">
                {brand && (
                  <a
                    href={`/brands/${brand.toLowerCase().replace(/\s+/g, '-')}`}
                    className="text-[#FF6B03] hover:scale-110 transition-transform font-semibold flex items-center gap-1"
                  >
                    <Star className="w-4 h-4" />
                    {brand}
                  </a>
                )}

                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-600">SKU: {sku}</span>
                </div>

                <div className={`font-bold ${rushEnabled ? 'text-4xl text-[#FF6B03]' : 'text-2xl text-[#FF6B03]'}`}>
                  ${(calculatePrice() / moqValue).toFixed(2)}
                  {compareAtPrice && compareAtPrice > price && (
                    <span className="text-sm text-gray-500 line-through ml-2">
                      ${compareAtPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              {/* Color Swatches */}
              {colors && colors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold">Available Colors:</h3>
                  <div className="flex gap-2 flex-wrap">
                    {colors.map((color: any, index: number) => {
                      const isWhite = color.hexCode?.toLowerCase() === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff';
                      return (
                        <button
                          key={index}
                          onClick={() => handleColorSelect(index)}
                          className={`group relative w-10 h-10 rounded-full border-2 transition-all ${selectedColor === index ? 'border-[#FF6B03] scale-110' : 'border-gray-300'} ${isWhite ? 'bg-white' : ''}`}
                          style={{ backgroundColor: isWhite ? '#ffffff' : color.hexCode }}
                          title={color.name}
                        >
                          <span className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                            {color.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {selectedColor === null && (
                    <p className="text-xs text-gray-500 mt-1">Click a color to view its images</p>
                  )}
                </div>
              )}

              {/* Price Table */}
              {priceTiers && priceTiers.length > 0 && (
                <div className={`p-4 rounded-lg border ${rushEnabled ? 'bg-orange-50 border-orange-500' : 'bg-white'}`}>
                  <h3 className={`font-semibold mb-2 text-center ${rushEnabled ? 'text-orange-600' : 'text-newprimary'}`}>Volume Pricing</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                    {priceTiers.map((tier: any, index: number) => {
                      const isActive = getActiveTierIndex() === index;
                      let finalTierPrice = tier.price;
                      if (rushEnabled && rushPrice > 0) {
                        finalTierPrice += rushPrice;
                      }
                      const decorationIndex = parseInt(selectedDecorationIndex);
                      if (decorationIndex >= 0 && decorationMethods[decorationIndex]) {
                        finalTierPrice += decorationMethods[decorationIndex].price;
                      }
                      return (
                        <div
                          key={tier.quantity}
                          className={`p-2 rounded transition-colors ${isActive || rushEnabled
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-50 text-gray-900'
                            }`}
                        >
                          <div className={`font-bold ${isActive || rushEnabled ? 'text-white' : 'text-newprimary'}`}>
                            {tier.quantity}+
                          </div>
                          <div className={`text-sm ${isActive || rushEnabled ? 'text-white' : 'text-gray-600'}`}>
                            ${finalTierPrice.toFixed(2)}/each
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Rush Option (remains the same) */}
              {rushPrice > 0 && (
                <label className="flex items-center gap-3 cursor-pointer p-3 border-2 rounded-lg hover:bg-white transition-colors has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50">
                  <input type="checkbox" checked={rushEnabled} onChange={(e) => setRushEnabled(e.target.checked)} className="h-4 w-4 accent-orange-500" />
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <div>
                    <span className="font-semibold">Rush Production</span>
                    <span className="text-sm text-gray-600 ml-2">(+${rushPrice.toFixed(2)}/item)</span>
                  </div>
                </label>
              )}

              {/* NEW: Decoration Method Dropdown */}
              {decorationMethods.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="decoration-method" className="font-semibold">Decoration Method</Label>
                  <Select value={selectedDecorationIndex} onValueChange={setSelectedDecorationIndex}>
                    <SelectTrigger id="decoration-method">
                      <SelectValue placeholder="Select a decoration method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-1">None</SelectItem>
                      {decorationMethods.map((method: any, index: number) => (
                        <SelectItem key={index} value={index.toString()}>
                          {method.name} (+${method.price.toFixed(2)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {/* Display details for the selected method */}
                  {(() => {
                    const decorationIndex = parseInt(selectedDecorationIndex);
                    const selectedDecoration = decorationIndex >= 0 ? decorationMethods[decorationIndex] : null;
                    return selectedDecoration && selectedDecoration.details ? (
                      <div className="text-xs text-muted-foreground p-2 bg-gray-100 rounded-md mt-1">
                        {selectedDecoration.details}
                      </div>
                    ) : null;
                  })()}
                </div>
              )}

              {/* Delivery Date */}
              {productionTime > 0 && (
                <div className={`p-4 rounded-lg flex items-center gap-3 ${rushEnabled ? 'bg-orange-50' : 'bg-blue-50'}`}>
                  <Clock className={`w-6 h-6 ${rushEnabled ? 'text-orange-600' : 'text-blue-600'}`} />
                  <div>
                    <div className="font-semibold">Order today and get it by:</div>
                    <div className={`text-lg ${rushEnabled ? 'text-orange-600 font-bold' : 'text-blue-600'}`}>{calculateDeliveryDate()}</div>
                  </div>
                </div>
              )}

              {/* Contact Number */}
              {contactNumber && (
                <div className="bg-[#FF6B03] text-white p-4 rounded-lg flex items-center gap-3">
                  <Phone className="w-6 h-6" />
                  <div>
                    <div className="text-sm">Need help? Call us:</div>
                    <div className="text-xl font-bold">{contactNumber}</div>
                  </div>
                </div>
              )}

              <div className="bg-newsecondary p-4 sm:p-6 rounded-3xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <h2 className="font-bold text-base sm:text-lg">Quantity:</h2>
                  <div className="flex items-center border-2 border-newprimary bg-white rounded-full px-2 sm:px-4 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        setMoqValue(prev => {
                          const nv = Math.max(effectiveMoqMin, prev - 1);
                          setMoqInput(String(nv));
                          return nv;
                        });
                      }}
                      className="px-3 text-3xl text-newprimary hover:bg-gray-100 rounded-l-full transition-colors"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={moqInput}
                      onChange={(e) => {
                        const value = e.target.value;
                        // allow empty string while typing, or digits only
                        if (value === "" || /^\d+$/.test(value)) {
                          setMoqInput(value);
                        }
                      }}
                      onBlur={(e) => {
                        const val = e.target.value;
                        let num = parseInt(val);
                        if (isNaN(num) || val === "") {
                          num = effectiveMoqMin;
                        }
                        if (num < effectiveMoqMin) num = effectiveMoqMin;
                        if (num > effectiveMoqMax) num = effectiveMoqMax;
                        setMoqValue(num);
                        setMoqInput(String(num));
                      }}
                      className="text-lg sm:text-xl font-semibold w-20 sm:w-24 bg-transparent text-center border-0 focus:outline-none focus:ring-2 focus:ring-newprimary rounded px-1 sm:px-2 py-1"
                      min={effectiveMoqMin}
                      max={effectiveMoqMax}
                    />
                    <button
                      onClick={() => {
                        setMoqValue(prev => {
                          const nv = Math.min(effectiveMoqMax, prev + 1);
                          setMoqInput(String(nv));
                          return nv;
                        });
                      }}
                      className="px-3 text-3xl text-newprimary hover:bg-gray-100 rounded-r-full transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold">{effectiveMoqMin}</span>
                  <input
                    type="range"
                    min={effectiveMoqMin}
                    max={effectiveMoqMax}
                    value={moqValue}
                    onChange={e => {
                      const nv = Number(e.target.value);
                      setMoqValue(nv);
                      setMoqInput(String(nv));
                    }}
                    className="flex-1 custom-slider"
                  />
                  <span className="text-sm font-semibold">{effectiveMoqMax}+</span>
                </div>

                <div className="text-sm text-gray-600">MOQ: {effectiveMoqMin}</div>

                {/* Special Instructions */}
                <div>
                  <h3 className="font-semibold mb-2">Special Instructions:</h3>
                  <Textarea
                    value={sInstruction}
                    onChange={(e) => setSInstruction(e.target.value)}
                    placeholder="PRINT POSITION, COLOURS, DIFFERENT QUANTITIES AND SIZES ETC."
                    className="min-h-[80px] bg-white rounded-xl"
                  />
                </div>

                {/* Estimated Total */}
                <div className="border-t pt-4">
                  <div className="flex items-baseline mb-2">
                    <span className="font-bold">Estimated Total:</span>
                    <span className="ml-2 text-3xl font-bold text-orange-600">
                      ${calculatePrice().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-4 break-words">
                    A detailed quotation including freight, official artwork, and confirmation of stock availability will be provided. No payment is required at this stage.
                  </p>

                  <Button
                    onClick={handleAddToCart}
                    className="w-full bg-newprimary hover:bg-newprimary/90 text-white text-lg py-6 rounded-full"
                  >
                    ADD TO QUOTE
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full border-2 border-[#FF6B03] text-[#FF6B03] hover:bg-[#FF6B03] hover:text-white text-sm sm:text-base py-2 sm:py-3">
                      Get Visual Mock-up
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Request Visual Mock-up</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Your Name *"
                        value={mockupForm.name}
                        onChange={(e) => setMockupForm({ ...mockupForm, name: e.target.value })}
                      />
                      <Input
                        type="email"
                        placeholder="Email *"
                        value={mockupForm.email}
                        onChange={(e) => setMockupForm({ ...mockupForm, email: e.target.value })}
                      />
                      <Input
                        type="tel"
                        placeholder="Phone"
                        value={mockupForm.phone}
                        onChange={(e) => setMockupForm({ ...mockupForm, phone: e.target.value })}
                      />
                      <Textarea
                        placeholder="Tell us about your design requirements..."
                        value={mockupForm.message}
                        onChange={(e) => setMockupForm({ ...mockupForm, message: e.target.value })}
                        className="min-h-[100px]"
                      />
                      <Button
                        onClick={handleMockupSubmit}
                        disabled={isSubmitting}
                        className="w-full bg-[#FF6B03] hover:bg-[#e55d02]"
                      >
                        {isSubmitting ? "Sending..." : "Submit Request"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full border-2 border-[#FF6B03] text-[#FF6B03] hover:bg-[#FF6B03] hover:text-white text-sm sm:text-base py-2 sm:py-3">
                      Request Sample
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Request Physical Sample</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Your Name *"
                        value={sampleForm.name}
                        onChange={(e) => setSampleForm({ ...sampleForm, name: e.target.value })}
                      />
                      <Input
                        type="email"
                        placeholder="Email *"
                        value={sampleForm.email}
                        onChange={(e) => setSampleForm({ ...sampleForm, email: e.target.value })}
                      />
                      <Input
                        type="tel"
                        placeholder="Phone"
                        value={sampleForm.phone}
                        onChange={(e) => setSampleForm({ ...sampleForm, phone: e.target.value })}
                      />
                      <Textarea
                        placeholder="Shipping Address *"
                        value={sampleForm.address}
                        onChange={(e) => setSampleForm({ ...sampleForm, address: e.target.value })}
                        className="min-h-[100px]"
                      />
                      <Button
                        onClick={handleSampleSubmit}
                        disabled={isSubmitting}
                        className="w-full bg-[#FF6B03] hover:bg-[#e55d02]"
                      >
                        {isSubmitting ? "Sending..." : "Submit Request"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Promo Banner */}
              <div className="bg-[#05172d] rounded-full py-3 px-6 text-center">
                <span className="text-white font-semibold text-lg">
                  Order Now & Get 100 Branded Pens FREE!
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>


      <div className="w-full px-4 sm:px-6 py-8 bg-gray-50 overflow-x-hidden">
        <div className="container mx-auto max-w-full">
          <div className="flex flex-wrap sm:flex-nowrap border-b overflow-x-auto">
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'description'
                ? 'border-b-4 border-[#05172d] text-[#05172d]'
                : 'text-gray-500'
                }`}
              onClick={() => setSelectedTab('description')}
            >
              Description
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'specifications'
                ? 'border-b-4 border-[#05172d] text-[#05172d]'
                : 'text-gray-500'
                }`}
              onClick={() => setSelectedTab('specifications')}
            >
              Specifications
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'reviews'
                ? 'border-b-4 border-[#05172d] text-[#05172d]'
                : 'text-gray-500'
                }`}
              onClick={() => setSelectedTab('reviews')}
            >
              Reviews
            </button>
            <button
              className={`px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-lg font-semibold whitespace-nowrap ${selectedTab === 'shipping'
                ? 'border-b-4 border-[#05172d] text-[#05172d]'
                : 'text-gray-500'
                }`}
              onClick={() => setSelectedTab('shipping')}
            >
              Shipping Info
            </button>
          </div>

          <div className="mt-8 p-6 bg-white rounded-lg">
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
                {shippingInformation ? (
                  <div className="whitespace-pre-wrap">{shippingInformation}</div>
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
            <h2 className="text-3xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq: any, index: number) => (
                <div key={index} className="border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                    className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors"
                  >
                    <span className="font-semibold text-left">{faq.question}</span>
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
                <Input placeholder="Your Name *" />
                <Input type="email" placeholder="Email *" />
                <Input type="tel" placeholder="Phone" />
                <Textarea
                  placeholder="Tell us about your requirements..."
                  className="min-h-[120px]"
                />
                <Button className="w-full bg-[#FF6B03] hover:bg-[#e55d02]">
                  Submit Request
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      <RelatedProducts currentProductId={id || _id} />
    </>
  );
}

