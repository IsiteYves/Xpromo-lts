"use client";

import { useState, useEffect, useRef } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  ranges,
  WithfactoryDirect,
  withoutFactoryDirect,
  xpromoProducts,
} from "@/data/products";
import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import { FilterSidebar } from "@/components/products/FilterSideBar";
import { ProductCard } from "@/components/products/ProductCard";
import LoadMoreButton from "@/components/products/LoadMoreButton";
import PageWrapper from "@/components/PageWrapper";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useParams, useRouter } from "next/navigation";
import { staticCategories } from "@/data/staticCategories";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { PRICE_RANGE_OPTIONS } from "@/lib/filterOptions";

interface BrandOption {
  _id: string;
  name: string;
  slug: string;
}

export default function ProductsPage() {
  const [selectedStyle, setSelectedStyle] = useState<string>();
  const [selectedRange, setSelectedRange] = useState<string>();
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState<string>();
  const [selectedBudgetCategory, setSelectedBudgetCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("popular");
  const [mounted, setMounted] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [quickQuoteName, setQuickQuoteName] = useState("");
  const [quickQuoteEmail, setQuickQuoteEmail] = useState("");
  const [quickQuoteQuantity, setQuickQuoteQuantity] = useState("");
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [customRequestForm, setCustomRequestForm] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [selectedIcons, setSelectedIcons] = useState<string[]>([]);
  const [selectedDecorations, setSelectedDecorations] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | undefined>(undefined);
  const [priceMin, setPriceMin] = useState<number | undefined>(undefined);
  const [priceMax, setPriceMax] = useState<number | undefined>(undefined);
  const [brandOptions, setBrandOptions] = useState<BrandOption[]>([]);
  const [brandCounts, setBrandCounts] = useState<Record<string, number>>({});
  const [decorationCounts, setDecorationCounts] = useState<Record<string, number>>({});
  const [iconCounts, setIconCounts] = useState<Record<string, number>>({});
  const quoteFormRef = useRef<HTMLFormElement | null>(null);
  const [isQuoteSticky, setIsQuoteSticky] = useState(false);
  const [quoteFormHeight, setQuoteFormHeight] = useState(0);
  // Get searchScope from Redux store
  const { searchScope } = useSelector((state: RootState) => state.factory);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryData, setCategoryData] = useState<{
    name: string;
    description: string;
    bottomHeading?: string;
    bottomDescription?: string;
  } | null>(null);
  const { categoryId } = useParams();
  const router = useRouter();

  // Helper: slug to display name
  function getCategoryNameFromSlug(slug: string | undefined) {
    if (!slug) return undefined;
    const main = staticCategories.find(cat => cat.slug === slug);
    return main ? main.categoryName : undefined;
  }

  // Helper: subcategory name to slug (for selected main category)
  function getSubcategorySlug(mainCategory: string | undefined, subcategoryName: string | undefined) {
    if (!mainCategory || !subcategoryName) return undefined;
    const main = staticCategories.find(cat => cat.categoryName === mainCategory);
    if (!main) return undefined;
    const sub = main.subcategories.find(sub => sub.categoryName === subcategoryName);
    return sub?.slug;
  }

  // Helper: sub-subcategory name to slug (for selected subcategory)
  function getSubSubcategorySlug(mainCategory: string | undefined, subcategoryName: string | undefined, subSubcategoryName: string | undefined) {
    if (!mainCategory || !subcategoryName || !subSubcategoryName) return undefined;
    const main = staticCategories.find(cat => cat.categoryName === mainCategory);
    if (!main) return undefined;
    const sub = main.subcategories.find(sub => sub.categoryName === subcategoryName);
    if (!sub) return undefined;
    const subSub = sub.subcategories?.find(subSub => subSub.categoryName === subSubcategoryName);
    return subSub?.slug;
  }

  useEffect(() => {
    if (categoryId) {
      const displayName = getCategoryNameFromSlug(typeof categoryId === 'string' ? categoryId : Array.isArray(categoryId) ? categoryId[0] : '');
      setSelectedCategory(displayName);
      setMounted(true);
      setCurrentPage(1);
      setProducts([]);
      setHasMore(true);
      fetchData(1, false, displayName, selectedStyle, selectedSubSubcategory);
    }
  }, [categoryId]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch('/api/brands');
        if (!response.ok) return;
        const data = await response.json();
        setBrandOptions(data || []);
      } catch (error) {
        console.error('Error fetching brands:', error);
      }
    };
    fetchBrands();
  }, []);

  useEffect(() => {
    let stickyThreshold: number | null = null;

    const handlePosition = () => {
      if (!quoteFormRef.current) return;

      const rect = quoteFormRef.current.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset || 0;

      if (scrollY === 0 || scrollY < 10) {
        setIsQuoteSticky(false);
        setQuoteFormHeight(0);
        stickyThreshold = null;
        return;
      }

      if (isQuoteSticky) {
        if (stickyThreshold !== null && scrollY < stickyThreshold) {
          setIsQuoteSticky(false);
          setQuoteFormHeight(0);
          stickyThreshold = null;
        } else {
          setQuoteFormHeight(rect.height);
        }
      } else {
        if (rect.top <= 0) {
          if (stickyThreshold === null) {
            stickyThreshold = scrollY;
          }
          setIsQuoteSticky(true);
          setQuoteFormHeight(rect.height);
        }
      }
    };

    const handleResize = () => {
      if (quoteFormRef.current && isQuoteSticky) {
        setQuoteFormHeight(quoteFormRef.current.getBoundingClientRect().height);
      }
      stickyThreshold = null;
    };

    window.addEventListener('scroll', handlePosition, { passive: true });
    window.addEventListener('resize', handleResize);
    handlePosition();

    return () => {
      window.removeEventListener('scroll', handlePosition);
      window.removeEventListener('resize', handleResize);
    };
  }, [isQuoteSticky]);

  // Watch for filter changes (category, subcategory, sub-subcategory, scope, budget category, sortBy)
  useEffect(() => {
    if (mounted) {
      setCurrentPage(1);
      setProducts([]);
      setHasMore(true);
      fetchData(1, false, selectedCategory, selectedStyle, selectedSubSubcategory);
    }
  }, [
    selectedCategory,
    selectedStyle,
    selectedSubSubcategory,
    searchScope,
    selectedBudgetCategory,
    sortBy,
    mounted,
    selectedIcons,
    selectedDecorations,
    selectedBrands,
    priceMin,
    priceMax
  ]);


  // Apply filters
  // const filteredProducts = xpromoProducts.filter((product: any) => {
  //   if (
  //     selectedStyle &&
  //     product.subcategory?.toLowerCase() !== selectedStyle.toLowerCase()
  //   )
  //     return false;
  //   if (selectedRange && product.range !== selectedRange) return false;
  //   if (
  //     selectedCategory &&
  //     product.category?.sub?.toString().toLowerCase() !==
  //     selectedCategory?.toString().toLowerCase()
  //   )
  //     return false;
  //   // Filter by factoryDirect property using Redux state
  //   if (
  //     isFactoryDirect !== undefined &&
  //     product.factoryDirect !== isFactoryDirect
  //   )
  //     return false;

  //   return true;
  // });


  const fetchData = async (page: number = 1, append: boolean = false, selectedCat?: string, selectedSubcat?: string, selectedSubSubcat?: string) => {
    try {
      setIsLoading(true);
      const temp = selectedCat ? selectedCat : categoryId;
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', '20');
      params.set('category', typeof temp === "string" ? temp : Array.isArray(temp) ? temp[0] : "");

      const sortMap: Record<string, string> = {
        'popular': '-isPopular',
        'newest': '-createdAt',
        'oldest': 'createdAt',
        'price-low': 'price',
        'price-high': '-price',
        'name-asc': 'name',
        'name-desc': '-name',
      };
      params.set('sort', sortMap[sortBy] || '-isPopular');

      // Determine which subcategory slug to use based on selection level
      let subcatSlug;
      if (selectedSubSubcat || selectedSubSubcategory) {
        // If sub-subcategory is selected, use its slug
        subcatSlug = getSubSubcategorySlug(selectedCat || selectedCategory, selectedSubcat || selectedStyle, selectedSubSubcat || selectedSubSubcategory);
      } else if (selectedSubcat || selectedStyle) {
        // If only subcategory is selected, use its slug
        subcatSlug = getSubcategorySlug(selectedCat || selectedCategory, selectedSubcat || selectedStyle);
      }

      if (subcatSlug) {
        params.set('subcategory', subcatSlug);
      }

      // Apply budget category filter if selected
      if (selectedBudgetCategory) {
        params.set('budgetCategory', selectedBudgetCategory);
      }

      // Apply scope filter if not 'all'
      if (searchScope !== 'all') {
        params.set('scope', searchScope);
      }

      if (selectedIcons.length > 0) {
        params.set('icons', selectedIcons.join(','));
      }

      if (selectedDecorations.length > 0) {
        params.set('decorations', selectedDecorations.join(','));
      }

      if (selectedBrands.length > 0) {
        params.set('brands', selectedBrands.join(','));
      }

      if (priceMin !== undefined) {
        params.set('priceMin', priceMin.toString());
      }
      if (priceMax !== undefined) {
        params.set('priceMax', priceMax.toString());
      }
      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();

      if (!append) {
        setTimeout(async () => {
          try {
            const countParams = new URLSearchParams(params);
            countParams.set('limit', '1000');
            countParams.set('page', '1');
            const countResponse = await fetch(`/api/products?${countParams.toString()}`, {
              next: { revalidate: 600 }
            });
            const countData = await countResponse.json();

            const brandCountMap: Record<string, number> = {};
            const decorationCountMap: Record<string, number> = {};
            const iconCountMap: Record<string, number> = {};

            if (countData.products && Array.isArray(countData.products)) {
              countData.products.forEach((product: any) => {
                if (product.brand) {
                  const brandSlug = typeof product.brand === 'string' ? product.brand : product.brand.slug;
                  if (brandSlug) {
                    brandCountMap[brandSlug] = (brandCountMap[brandSlug] || 0) + 1;
                  }
                }
                if (product.decorationMethods && Array.isArray(product.decorationMethods)) {
                  product.decorationMethods.forEach((method: any) => {
                    const methodName = typeof method === 'string' ? method : method.name;
                    if (methodName) {
                      decorationCountMap[methodName] = (decorationCountMap[methodName] || 0) + 1;
                    }
                  });
                }
                if (product.icons && Array.isArray(product.icons)) {
                  product.icons.forEach((iconId: string) => {
                    if (iconId) {
                      iconCountMap[iconId] = (iconCountMap[iconId] || 0) + 1;
                    }
                  });
                }
              });
            }

            setBrandCounts(brandCountMap);
            setDecorationCounts(decorationCountMap);
            setIconCounts(iconCountMap);
          } catch (error) {
            console.error('Error fetching counts:', error);
          }
        }, 500);
      }

      if (append) {
        setProducts(prev => [...prev, ...(data.products || [])]);
      } else {
        setProducts(data.products || []);
      }
      setTotalCount(data.pagination?.total || 0);
      setHasMore(data.pagination?.page < data.pagination?.pages);
      setCurrentPage(page);
      setCategoryData(data.category || null);
      console.log("Fetched data:", data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoadingMore(false);
      setIsLoading(false);
    }
  };

  // Load more products
  const loadMore = async () => {
    if (!loadingMore && hasMore) {
      setLoadingMore(true);
      await fetchData(currentPage + 1, true, selectedCategory, selectedStyle, selectedSubSubcategory);
    }
  };

  // Custom handler for category selection with redirect logic
  const handleCategorySelect = (category: string | undefined) => {
    setSelectedCategory(category);

    // If category is being unselected, always redirect to all products (from category pages)
    // because subcategories are meaningless without a parent category
    if (!category) {
      // Clear all related filters first
      setSelectedStyle(undefined);
      setSelectedSubSubcategory(undefined);
      // Redirect to all products
      router.push('/allproducts');
      return;
    }
  };

  const handleSubcategorySelect = (subcategory: string | undefined) => {
    setSelectedStyle(subcategory);
    setSelectedSubSubcategory(undefined);
  };

  const handleIconToggle = (iconId: string | null) => {
    if (!iconId) {
      setSelectedIcons([]);
      return;
    }
    setSelectedIcons(prev => prev.includes(iconId) ? prev.filter(id => id !== iconId) : [...prev, iconId]);
  };

  const handleDecorationToggle = (method: string | null) => {
    if (!method) {
      setSelectedDecorations([]);
      return;
    }
    setSelectedDecorations(prev => prev.includes(method) ? prev.filter(item => item !== method) : [...prev, method]);
  };

  const handleBrandToggle = (slug: string | null) => {
    if (!slug) {
      setSelectedBrands([]);
      return;
    }
    setSelectedBrands(prev => prev.includes(slug) ? prev.filter(item => item !== slug) : [...prev, slug]);
  };

  const getSelectedCategoryName = () => {
    if (selectedSubSubcategory) return selectedSubSubcategory;
    if (selectedStyle) return selectedStyle;
    if (selectedCategory) return selectedCategory;
    if (categoryData?.name) return categoryData.name;
    return "PRODUCTS";
  };

  const handleQuickQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!quickQuoteName.trim() || !quickQuoteEmail.trim() || !quickQuoteQuantity.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    const quantity = parseInt(quickQuoteQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(quickQuoteEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmittingQuote(true);

    try {
      const categoryName = getSelectedCategoryName();
      const emailDomain = quickQuoteEmail.split('@')[1] || '';
      const companyName = emailDomain.split('.')[0] || 'Not provided';

      const emailData = {
        products: [
          {
            name: categoryName,
            quantity: quantity,
            specialInstruction: `Quick quote request from category page`,
            price: 0
          }
        ],
        totalAmount: 0,
        targetDate: new Date(),
        noDeadline: true,
        projectDescription: `Quick quote request for ${categoryName}`,
        hasLogo: false,
        name: quickQuoteName,
        company: companyName,
        phone: "Not provided",
        email: quickQuoteEmail,
        submissionDate: new Date(),
        formType: 'product'
      };

      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || result.details || 'Failed to submit quote request');
      }

      setQuickQuoteName("");
      setQuickQuoteEmail("");
      setQuickQuoteQuantity("");

      toast.success("Quote request submitted successfully! We'll get back to you soon.", {
        duration: 5000,
      });

      setTimeout(() => {
        router.push('/thankyou');
      }, 2000);
    } catch (error: any) {
      console.error('Error submitting quote:', error);
      toast.error(error.message || 'Failed to submit quote request. Please try again.');
    } finally {
      setIsSubmittingQuote(false);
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
        router.push('/thankyou');
      }, 2000);

    } catch (error: any) {
      console.error("Custom request submission error:", error);
      toast.error(error.message || "An error occurred while sending your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = products.filter((product: any) => {
    if (selectedColor) {
      const normalizeHex = (hex: string) => {
        if (!hex) return '';
        return hex.replace('#', '').toLowerCase().trim();
      };
      const selectedHex = normalizeHex(selectedColor);

      if (product.colors && Array.isArray(product.colors) && product.colors.length > 0) {
        const hasColor = product.colors.some((color: any) => {
          if (!color || !color.hexCode) return false;
          const productHex = normalizeHex(color.hexCode);
          return productHex === selectedHex;
        });
        return hasColor;
      }
      return false;
    }
    return true;
  });

  if (!mounted) return null;

  return (
    <PageWrapper className="max-w-7xl mx-auto">
      <BreadCrumbCustom
        currentPage={categoryData?.name || "Category"}
        previousPages={[
          { name: "Home", url: "/" },
          { name: "Collections", url: "/collections" },
        ]}
      />

      <div className="containers min-h-[90vh] mx-auto py-6 minh-">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Mobile filter button */}
          <div className="md:hidden flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Products</h1>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[300px] sm:w-[400px] overflow-y-auto"
              >
                <SheetHeader>
                  <SheetTitle className="flex justify-between items-center">
                    <span>Filters</span>
                    <Button variant="ghost" size="sm" className="h-8" onClick={() => {
                      handleSubcategorySelect(undefined);
                      setSelectedRange(undefined);
                      setSelectedBudgetCategory("");
                      handleCategorySelect(undefined);
                      setSelectedIcons([]);
                      setSelectedDecorations([]);
                      setSelectedBrands([]);
                      setSelectedPriceRange(undefined);
                    }}>
                      Reset
                    </Button>
                  </SheetTitle>
                </SheetHeader>
                <div className="py-4">
                  <FilterSidebar
                    ranges={ranges}
                    categories={
                      searchScope === 'factory' ? WithfactoryDirect : withoutFactoryDirect
                    }
                    selectedStyle={selectedStyle}
                    selectedRange={selectedRange}
                    selectedCategory={selectedCategory}
                    selectedSubSubcategory={selectedSubSubcategory}
                    onStyleSelect={handleSubcategorySelect}
                    onRangeSelect={setSelectedRange}
                    onCategorySelect={handleCategorySelect}
                    onSubSubcategorySelect={setSelectedSubSubcategory}
                    selectedBudgetCategory={selectedBudgetCategory}
                    onBudgetCategorySelect={setSelectedBudgetCategory}
                    selectedColor={selectedColor}
                    onColorSelect={setSelectedColor}
                    selectedIcons={selectedIcons}
                    onIconToggle={handleIconToggle}
                    selectedDecorations={selectedDecorations}
                    onDecorationToggle={handleDecorationToggle}
                    brandOptions={brandOptions}
                    selectedBrands={selectedBrands}
                    onBrandToggle={handleBrandToggle}
                    priceRanges={PRICE_RANGE_OPTIONS}
                    selectedPriceRange={selectedPriceRange}
                    onPriceRangeSelect={setSelectedPriceRange}
                    priceMin={priceMin}
                    priceMax={priceMax}
                    onPriceMinChange={setPriceMin}
                    onPriceMaxChange={setPriceMax}
                    decorationCounts={decorationCounts}
                    brandCounts={brandCounts}
                    iconCounts={iconCounts}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Sidebar with range filter */}
          <aside className="hidden md:block">
            <div
              className="sticky overflow-y-auto"
              style={{
                top: isQuoteSticky ? `${quoteFormHeight + 32}px` : '20px',
                maxHeight: isQuoteSticky ? `calc(100vh - ${quoteFormHeight + 52}px)` : 'calc(100vh - 30px)'
              }}
            >
              <FilterSidebar
                ranges={ranges}
                categories={
                  searchScope === 'factory' ? WithfactoryDirect : withoutFactoryDirect
                }
                selectedStyle={selectedStyle}
                selectedRange={selectedRange}
                selectedCategory={selectedCategory}
                selectedSubSubcategory={selectedSubSubcategory}
                onStyleSelect={handleSubcategorySelect}
                onRangeSelect={setSelectedRange}
                onCategorySelect={handleCategorySelect}
                onSubSubcategorySelect={setSelectedSubSubcategory}
                selectedBudgetCategory={selectedBudgetCategory}
                onBudgetCategorySelect={setSelectedBudgetCategory}
                selectedColor={selectedColor}
                onColorSelect={setSelectedColor}
                selectedIcons={selectedIcons}
                onIconToggle={handleIconToggle}
                selectedDecorations={selectedDecorations}
                onDecorationToggle={handleDecorationToggle}
                brandOptions={brandOptions}
                selectedBrands={selectedBrands}
                onBrandToggle={handleBrandToggle}
                priceRanges={PRICE_RANGE_OPTIONS}
                selectedPriceRange={selectedPriceRange}
                onPriceRangeSelect={setSelectedPriceRange}
                priceMin={priceMin}
                priceMax={priceMax}
                onPriceMinChange={setPriceMin}
                onPriceMaxChange={setPriceMax}
                decorationCounts={decorationCounts}
                brandCounts={brandCounts}
                iconCounts={iconCounts}
              />
            </div>
          </aside>

          {/* Product grid */}
          <main className="md:col-span-3">
            {/* Category Title and Description */}
            {categoryData && (
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold text-newprimary mb-4 text-center">
                  {categoryData.name}
                </h1>
                {categoryData.description && (
                  <p className="text-gray-600 whitespace-pre-wrap text-left w-full">
                    {categoryData.description}
                  </p>
                )}
              </div>
            )}

            {isLoading ? (
              // Skeleton Loading State
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="w-full h-48 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : filteredProducts?.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg  text-newprimary font-bold">
                  No products found
                </h3>
                <p className="text-muted-foreground mt-2">
                  Try adjusting your filters
                </p>
                <button
                  className=" border-newprimary font-bold border rounded-full px-5 py-1 mt-2 hover:bg-newprimary hover:text-white "
                  onClick={() => {
                    handleSubcategorySelect(undefined);
                    setSelectedRange(undefined);
                    setSelectedBudgetCategory("");
                    handleCategorySelect(undefined);
                    setSelectedIcons([]);
                    setSelectedDecorations([]);
                    setSelectedBrands([]);
                    setSelectedPriceRange(undefined);
                    setPriceMin(undefined);
                    setPriceMax(undefined);
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                {filteredProducts.length > 0 && (
                  <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                    <div className="text-sm text-gray-600">
                      <span>Showing <strong>{filteredProducts.length}</strong> results</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label htmlFor="sort-category" className="text-sm font-medium text-gray-700">
                        Sort By:
                      </label>
                      <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-[180px]" id="sort-category">
                          <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="popular">Most Popular</SelectItem>
                          <SelectItem value="newest">Newest First</SelectItem>
                          <SelectItem value="oldest">Oldest First</SelectItem>
                          <SelectItem value="price-low">Price: Low to High</SelectItem>
                          <SelectItem value="price-high">Price: High to Low</SelectItem>
                          <SelectItem value="name-asc">Name: A to Z</SelectItem>
                          <SelectItem value="name-desc">Name: Z to A</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {filteredProducts.length > 0 && (
                  <>
                    {!isQuoteSticky && (
                      <form
                        ref={quoteFormRef}
                        onSubmit={handleQuickQuoteSubmit}
                        className="bg-[#E0EBFD] flex flex-col md:flex-row items-center gap-4 rounded-t-2xl px-6 py-6 mb-8"
                      >
                        <div className="flex-shrink-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-[#05172D] font-bold text-base uppercase leading-tight">QUICK</span>
                            <span className="text-[#FF6B03] font-bold text-sm uppercase leading-tight max-w-44 truncate text-ellipsis">{getSelectedCategoryName().toUpperCase()}</span>
                          </div>
                          <span className="text-[#05172D] font-bold text-base uppercase leading-tight">QUOTE</span>
                        </div>
                        <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-4 w-full">
                          <Input
                            type="text"
                            placeholder="Full name"
                            value={quickQuoteName}
                            onChange={(e) => setQuickQuoteName(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            required
                          />
                          <Input
                            type="email"
                            placeholder="Email"
                            value={quickQuoteEmail}
                            onChange={(e) => setQuickQuoteEmail(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            required
                          />
                          <Input
                            type="number"
                            placeholder="Quantity"
                            value={quickQuoteQuantity}
                            onChange={(e) => setQuickQuoteQuantity(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            min="1"
                            required
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={isSubmittingQuote}
                          className="bg-[#05172D] hover:bg-[#05172D]/90 text-white font-bold uppercase rounded-md px-8 py-3 whitespace-nowrap flex-shrink-0"
                        >
                          {isSubmittingQuote ? "Submitting..." : "Request Quote"}
                        </Button>
                      </form>
                    )}
                    {isQuoteSticky && (
                      <form
                        ref={quoteFormRef}
                        onSubmit={handleQuickQuoteSubmit}
                        className="bg-[#E0EBFD] flex flex-col md:flex-row items-center gap-4 fixed top-0 left-0 right-0 w-full rounded-none px-4 md:px-10 py-4 z-40 shadow-lg border-b border-[#c5d6f4]"
                      >
                        <div className="flex-shrink-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-[#05172D] font-bold text-base uppercase leading-tight">QUICK</span>
                            <span className="text-[#FF6B03] font-bold text-sm uppercase leading-tight max-w-44 truncate text-ellipsis">{getSelectedCategoryName().toUpperCase()}</span>
                          </div>
                          <span className="text-[#05172D] font-bold text-base uppercase leading-tight">QUOTE</span>
                        </div>
                        <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-4 w-full">
                          <Input
                            type="text"
                            placeholder="Full name"
                            value={quickQuoteName}
                            onChange={(e) => setQuickQuoteName(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            required
                          />
                          <Input
                            type="email"
                            placeholder="Email"
                            value={quickQuoteEmail}
                            onChange={(e) => setQuickQuoteEmail(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            required
                          />
                          <Input
                            type="number"
                            placeholder="Quantity"
                            value={quickQuoteQuantity}
                            onChange={(e) => setQuickQuoteQuantity(e.target.value)}
                            className="rounded-full h-7 text-xs border-0 bg-white text-gray-700 placeholder:text-gray-500 focus-visible:ring-2 focus-visible:ring-[#05172D] flex-1"
                            min="1"
                            required
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={isSubmittingQuote}
                          className="bg-[#05172D] hover:bg-[#05172D]/90 text-white font-bold uppercase rounded-md px-8 py-3 whitespace-nowrap flex-shrink-0"
                        >
                          {isSubmittingQuote ? "Submitting..." : "Request Quote"}
                        </Button>
                      </form>
                    )}
                  </>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts?.map((product: any, index: number) => (
                    <ProductCard
                      showAddToCart={false}
                      key={product._id}
                      product={product}
                      selectedColorHex={selectedColor}
                      priority={index < 8}
                    />
                  ))}
                </div>

                {/* Load More Button */}
                {filteredProducts.length > 0 && (
                  <LoadMoreButton
                    loading={loadingMore}
                    hasMore={hasMore}
                    onLoadMore={loadMore}
                    currentCount={filteredProducts.length}
                    totalCount={totalCount}
                  />
                )}
              </>
            )}

            {/* Bottom Heading and Description */}
            {categoryData?.bottomHeading && (
              <div className="mt-16">
                <h2 className="text-3xl font-bold text-newprimary mb-4 text-left">
                  {categoryData.bottomHeading}
                </h2>
                {categoryData.bottomDescription && (
                  <p className="text-gray-600 whitespace-pre-wrap text-left w-full">
                    {categoryData.bottomDescription}
                  </p>
                )}
              </div>
            )}

            {/* Submit Request Section */}
            <div className="mt-16 bg-gradient-to-r from-[#07182d] to-[#0a2545] rounded-lg p-8 text-white">
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-3xl font-bold mb-4">Can't Find What You're Looking For?</h2>
                <p className="text-gray-200 mb-6">
                  Our team can source any promotional product you need. Submit a request and we'll get back to you within 24 hours with options and pricing.
                </p>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="lg" className="bg-[#FF6B03] hover:bg-[#e55d02] text-white px-8 py-6 text-lg">
                      Submit a Request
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

            {/* FAQ Section */}
            <div className="mt-16">
              <h2 className="text-3xl font-bold text-newprimary mb-8 text-center">Frequently Asked Questions</h2>
              <div className="space-y-4 max-w-3xl mx-auto">
                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    What's the minimum order quantity?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    Minimum order quantities vary by product. Most items start from 50-100 units for factory direct, and 25-50 units for local stock. Check each product card for specific MOQ details.
                  </p>
                </details>

                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    What's the difference between Factory Direct and Local Stock?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    <strong>Factory Direct:</strong> Lower prices, bulk quantities, 4-6 weeks delivery from overseas manufacturers.<br />
                    <strong>Local Stock:</strong> Faster delivery (3-7 days), smaller quantities available, items ready in Australia.
                  </p>
                </details>

                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    How long does delivery take?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    Delivery times depend on the product type:<br />
                    • Local Stock: 3-7 business days within Australia<br />
                    • Factory Direct: 4-6 weeks including production and shipping<br />
                    • Rush orders may be available for local stock items
                  </p>
                </details>

                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    Can you customize products with our logo?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    Yes! All our products can be customized with your logo, brand colors, and messaging. We offer various decoration options including screen printing, embroidery, laser engraving, and digital printing. Contact us for a custom quote.
                  </p>
                </details>

                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    Do you offer samples?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    Yes! We can provide samples for most products. Sample costs vary by item and may include shipping fees. Contact our team to request samples before placing your bulk order.
                  </p>
                </details>

                <details className="bg-white border border-gray-200 rounded-lg p-4">
                  <summary className="font-semibold text-lg cursor-pointer text-[#07182d] hover:text-[#FF6B03]">
                    What payment methods do you accept?
                  </summary>
                  <p className="mt-3 text-gray-600 pl-4">
                    We accept various payment methods including credit cards, bank transfers, and PayPal. For large orders, we can arrange payment terms. Contact us to discuss payment options for your order.
                  </p>
                </details>
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageWrapper>
  );
}
