"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Loader2, ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ProductImageGallery } from "@/components/products/product-image-gallery";
import { ProductFormData, ProductSize } from "@/types/product";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { Checkbox } from "@/components/ui/checkbox";
import Image from "next/image";
import { AVAILABLE_ICONS } from "@/lib/icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_TIER_QUANTITIES = [25, 50, 100, 250, 500, 1000];

interface Category {
  _id: string;
  name: string;
}

interface Brand {
  _id: string;
  name: string;
}

type ProductFaqEntry = {
  faqId?: string;
  question: string;
  answer: string;
};
// Function to generate SKU
function generateSKU(name: string): string {
  // Take first 3 characters of name (uppercase), add current timestamp
  const prefix = name.substring(0, 3).toUpperCase();
  const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
  return `${prefix}-${timestamp}`;
}

export default function NewProductPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);
  const [tagsInput, setTagsInput] = useState("");
  const [currentColor, setCurrentColor] = useState({ name: '', hexCode: '', images: [] as { url: string; position: number; altText?: string }[] });
  const [expandedColors, setExpandedColors] = useState<Set<number>>(new Set());
  const [tierConfigs, setTierConfigs] = useState(
    DEFAULT_TIER_QUANTITIES.map((quantity) => ({ quantity, enabled: false, price: '' }))
  );
  const [newTierQuantity, setNewTierQuantity] = useState('');
  const [newTierPrice, setNewTierPrice] = useState('');
  const [newAttribute, setNewAttribute] = useState({ key: "", value: "" });
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [dialogSelectedImages, setDialogSelectedImages] = useState<string[]>([]);
  const [currentColorIndex, setCurrentColorIndex] = useState<number | null>(null);
  const [predefinedColors, setPredefinedColors] = useState<Array<{ _id: string; name: string; hexCode: string; isActive: boolean }>>([]);
  const [isLoadingColors, setIsLoadingColors] = useState(true);
  const [faqTemplates, setFaqTemplates] = useState<Array<{ _id: string; question: string; answer: string; isActive: boolean }>>([]);
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(true);
  const [decorationMethods, setDecorationMethods] = useState<Array<{ _id: string; name: string; details?: string; isActive: boolean }>>([]);
  const [isLoadingDecorationMethods, setIsLoadingDecorationMethods] = useState(true);
  const [newMethod, setNewMethod] = useState({ name: '', price: '', details: '' });
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');

  const [formData, setFormData] = useState<any>({
    name: "",
    description: "",
    price: 0,
    compareAtPrice: undefined,
    stock: 0,
    categories: [],
    tags: [],
    sizes: [],
    images: [],
    brand: "",
    isActive: true,
    isFeatured: false,
    isPopular: false,
    factoryDirect: false,
    sku: "",
    icons: [],
    colors: [],
    priceTiers: [],
    rushPrice: undefined,
    decorationPrice: undefined,
    attributes: [],
    seo: {
      metaTitle: "",
      metaDescription: "",
      h1: "",
      imageAltText: "",
      noIndex: false,
      canonicalUrl: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
    },
    decorationMethods: [],
    moqMin: 10,
    moqMax: 1000,
    specifications: "",
    shippingInformation: "",
    budgetCategory: "Best Value",
    contactNumber: "",
    faqs: [],
    faqEntries: [],
    productionTime: 10,
    rushProductionTime: 3,
  });

  useEffect(() => {
    const fetchAllCategories = async () => {
      let allCategories: any[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        try {
          const response = await fetch(`/api/categories?isActive=true&skipCounts=true&page=${page}&limit=100`);
          if (!response.ok) break;
          const data = await response.json();
          const normalized = Array.isArray(data) ? data : Array.isArray(data?.categories) ? data.categories : [];
          allCategories = [...allCategories, ...normalized];

          if (data.pagination) {
            hasMore = page < data.pagination.pages;
            page++;
          } else {
            hasMore = normalized.length === 100;
            page++;
          }
        } catch (error) {
          console.error('Error fetching categories:', error);
          break;
        }
      }

      return allCategories;
    };

    Promise.all([
      fetchAllCategories(),
      fetch('/api/brands').then(res => res.ok ? res.json() : []).catch(() => []),
      fetch('/api/colors?isActive=true').then(res => res.ok ? res.json().then(data => Array.isArray(data) ? data.filter((color: any) => color.isActive) : []) : []).catch(() => []),
      fetch('/api/faq-templates').then(res => res.ok ? res.json() : []).catch(() => []),
      fetch('/api/decoration-methods?isActive=true').then(res => res.ok ? res.json() : []).catch(() => [])
    ]).then(([categoriesData, brandsData, colorsData, faqsData, decorationMethodsData]) => {
      const normalizedCategories = Array.isArray(categoriesData) ? categoriesData : [];
      setCategories(normalizedCategories);
      setBrands(Array.isArray(brandsData) ? brandsData : []);
      setPredefinedColors(Array.isArray(colorsData) ? colorsData : []);
      setFaqTemplates(Array.isArray(faqsData) ? faqsData : []);
      setDecorationMethods(Array.isArray(decorationMethodsData) ? decorationMethodsData : []);

      setIsLoadingCategories(false);
      setIsLoadingBrands(false);
      setIsLoadingColors(false);
      setIsLoadingFaqs(false);
      setIsLoadingDecorationMethods(false);
    }).catch((error) => {
      console.error("Error loading data:", error);
      toast.error("Failed to load some data");
      setCategories([]);
      setBrands([]);
      setPredefinedColors([]);
      setFaqTemplates([]);
      setDecorationMethods([]);
      setIsLoadingCategories(false);
      setIsLoadingBrands(false);
      setIsLoadingColors(false);
      setIsLoadingFaqs(false);
      setIsLoadingDecorationMethods(false);
    });
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCategoryChange = (categoryIds: string[]) => {
    setFormData((prev: any) => ({
      ...prev,
      categories: categoryIds.map(String),
    }));
  };

  const handleBrandChange = (value: string) => {
    handleChange("brand", value === "none" ? "" : String(value));
  };

  const handleIconChange = (iconId: string, checked: boolean) => {
    let currentIcons = formData.icons || [];
    let newIcons;

    if (checked) {
      newIcons = [...new Set([...currentIcons, iconId])];
    } else {
      newIcons = currentIcons.filter((id: string) => id !== iconId);
    }

    handleChange('icons', newIcons);
  };

  const openImageDialogForNewColor = () => {
    setDialogSelectedImages(Array.isArray(currentColor.images)
      ? currentColor.images.map((img: any) => img.url)
      : []);
    setCurrentColorIndex(null);
    setIsImageDialogOpen(true);
  };

  const openImageDialogForColor = (index: number) => {
    const color = formData.colors[index] as any;
    const images = Array.isArray(color?.images) ? color.images : [];
    setDialogSelectedImages(images.map((img: { url: string }) => img.url));
    setCurrentColorIndex(index);
    setIsImageDialogOpen(true);
  };

  const handleConfirmImageSelection = () => {
    const selectedImageObjects = dialogSelectedImages.map((url, idx) => ({
      url,
      position: idx,
      altText: `Color image ${idx + 1}`
    }));

    if (currentColorIndex === null) {
      setCurrentColor(prev => ({ ...prev, images: selectedImageObjects }));
    } else {
      const updatedColors = [...formData.colors];
      updatedColors[currentColorIndex].images = selectedImageObjects;
      handleChange('colors', updatedColors);
    }

    setIsImageDialogOpen(false);
  };

  const handleAddColor = () => {
    if (currentColor.name && currentColor.hexCode) {
      const colorExists = formData.colors.some((c: any) => c.name === currentColor.name && c.hexCode === currentColor.hexCode);
      if (colorExists) {
        toast.error("This color already exists in the product.");
        return;
      }

      handleChange('colors', [...formData.colors, currentColor]);
      setCurrentColor({ name: '', hexCode: '', images: [] });
      toast.success(`Color "${currentColor.name}" added to product`);
    } else {
      toast.error("Please select a color first.");
    }
  };

  const handleRemoveColor = (index: number) => {
    const updatedColors = formData.colors.filter((_: any, i: number) => i !== index);
    handleChange('colors', updatedColors);
  };

  const syncPriceTiers = (configs: { quantity: number; enabled: boolean; price: string }[]) => {
    const enabledTiers = configs
      .filter((config) => config.enabled && config.price.trim() !== '' && !isNaN(parseFloat(config.price)))
      .map((config) => ({
        quantity: config.quantity,
        price: parseFloat(config.price)
      }))
      .sort((a, b) => a.quantity - b.quantity);
    handleChange('priceTiers', enabledTiers);
  };

  const handleTierConfigChange = (index: number, field: 'enabled' | 'price', value: boolean | string) => {
    const updatedConfigs = [...tierConfigs];
    updatedConfigs[index] = { ...updatedConfigs[index], [field]: value };
    setTierConfigs(updatedConfigs);
    syncPriceTiers(updatedConfigs);
  };

  const handleAddCustomTier = () => {
    const quantityValue = parseInt(newTierQuantity, 10);
    const priceValue = parseFloat(newTierPrice);
    if (!quantityValue || quantityValue <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }
    if (isNaN(priceValue) || priceValue <= 0) {
      toast.error("Enter a valid price");
      return;
    }
    const existingIndex = tierConfigs.findIndex((config) => config.quantity === quantityValue);
    let updatedConfigs = [...tierConfigs];
    if (existingIndex >= 0) {
      updatedConfigs[existingIndex] = {
        quantity: quantityValue,
        enabled: true,
        price: priceValue.toString()
      };
    } else {
      updatedConfigs.push({
        quantity: quantityValue,
        enabled: true,
        price: priceValue.toString()
      });
    }
    updatedConfigs = updatedConfigs.sort((a, b) => a.quantity - b.quantity);
    setTierConfigs(updatedConfigs);
    syncPriceTiers(updatedConfigs);
    setNewTierQuantity('');
    setNewTierPrice('');
  };

  const handleRemoveTier = (quantity: number) => {
    const updatedConfigs = tierConfigs.filter((config) => config.quantity !== quantity);
    setTierConfigs(updatedConfigs);
    syncPriceTiers(updatedConfigs);
  };

  const handleAddAttribute = () => {
    if (newAttribute.key.trim() && newAttribute.value.trim()) {
      handleChange('attributes', [...formData.attributes, newAttribute]);
      setNewAttribute({ key: "", value: "" });
    } else {
      toast.error("Please provide both an attribute name and value.");
    }
  };

  const handleRemoveAttribute = (index: number) => {
    const updatedAttributes = formData.attributes.filter((_: any, i: number) => i !== index);
    handleChange('attributes', updatedAttributes);
  };

  const handleAddMethod = () => {
    const price = parseFloat(newMethod.price);
    if (newMethod.name.trim() && !isNaN(price) && price >= 0) {
      const methodExists = formData.decorationMethods.some((m: any) => m.name === newMethod.name);
      if (methodExists) {
        toast.error("This decoration method is already added to the product.");
        return;
      }

      handleChange('decorationMethods', [...formData.decorationMethods, { ...newMethod, price }]);
      setNewMethod({ name: '', price: '', details: '' });
      setSelectedMethodId('');
    } else {
      toast.error("Please select a method and enter a valid price.");
    }
  };

  const handleRemoveMethod = (index: number) => {
    const updatedMethods = formData.decorationMethods.filter((_: any, i: number) => i !== index);
    handleChange('decorationMethods', updatedMethods);
  };

  const handleFaqToggle = (faqId: string, checked: boolean) => {
    setFormData((prev: any) => {
      const currentFaqs = prev.faqs || [];
      if (checked) {
        if (currentFaqs.includes(faqId)) {
          return prev;
        }
        const template = faqTemplates.find(template => String(template._id) === faqId);
        const newEntry: ProductFaqEntry = {
          faqId,
          question: template?.question || "",
          answer: template?.answer || "",
        };
        return {
          ...prev,
          faqs: [...currentFaqs, faqId],
          faqEntries: [...prev.faqEntries.filter((entry: any) => entry.faqId !== faqId), newEntry],
        };
      }
      return {
        ...prev,
        faqs: currentFaqs.filter((id: string) => id !== faqId),
        faqEntries: prev.faqEntries.filter((entry: any) => entry.faqId !== faqId),
      };
    });
  };

  const handleFaqEntryChange = (index: number, field: 'question' | 'answer', value: string) => {
    setFormData((prev: any) => {
      const updatedEntries = [...prev.faqEntries];
      if (updatedEntries[index]) {
        updatedEntries[index] = { ...updatedEntries[index], [field]: value };
      }
      return {
        ...prev,
        faqEntries: updatedEntries,
      };
    });
  };

  const handleSeoChange = (field: keyof typeof formData.seo, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [field]: value
      }
    }));
  };

  // Handle image gallery changes (reordering, removal)
  const handleImagesChange = (urls: string[]) => {
    setProductImages(urls);

    const mappedImages = urls.map((url, index) => ({
      url,
      position: index,
      altText: formData.name || "Product image",
    }));

    setFormData((prev: any) => ({
      ...prev,
      images: mappedImages,
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Basic validation
      if (!formData.name.trim()) {
        toast.error("Product name is required");
        setActiveTab("general");
        setIsSubmitting(false);
        return;
      }

      if (!formData.description.trim()) {
        toast.error("Product description is required");
        setActiveTab("general");
        setIsSubmitting(false);
        return;
      }

      if (formData.price <= 0) {
        if (isNaN(formData.price) || formData.price === null || formData.price === undefined) {
          toast.error("Please enter a valid price");
        } else {
          toast.error("Product price must be greater than zero");
        }
        setActiveTab("pricing");
        setIsSubmitting(false);
        return;
      }

      if (!formData.sku || formData.sku.trim() === "") {
        // Auto-generate SKU if empty
        formData.sku = generateSKU(formData.name);
      }

      if (formData.sku.length < 5) {
        toast.error("SKU must be at least 5 characters long");
        setActiveTab("general");
        setIsSubmitting(false);
        return;
      }

      if (!formData.budgetCategory) {
        toast.error("Budget Category is required");
        setActiveTab("general");
        setIsSubmitting(false);
        return;
      }

      const { faqEntries, ...formValues } = formData;
      const customFaqPayload = (faqEntries || [])
        .filter((entry: any) => entry.faqId)
        .map((entry: any) => ({
          faqTemplate: entry.faqId,
          question: entry.question || "",
          answer: entry.answer || "",
        }));

      const payload = {
        ...formValues,
        customFaqs: customFaqPayload,
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create product");
      }

      const product = await response.json();

      toast.success("Product created successfully!");
      router.push(`/admin/products/${product._id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create product");
      console.error("Error creating product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 py-6 px-4 sm:px-6 md:pl-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-16 sm:pt-0">
        <h1 className="text-2xl sm:text-3xl font-bold">Add New Product</h1>
        <div className="flex space-x-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="flex-1 sm:flex-initial"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 sm:flex-initial">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Product"
            )}
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <div className="md:static sticky top-14 z-40 md:z-auto left-0 right-0 bg-white border-b border-gray-200 shadow-sm md:border-0 md:shadow-none md:bg-transparent">
          <div className="px-4 sm:px-6 md:px-0 py-2 md:py-0 overflow-x-auto md:overflow-visible">
            <TabsList className="w-full min-w-max md:w-auto flex md:inline-flex flex-nowrap gap-1 md:gap-0 justify-start">
              <TabsTrigger value="general" className="whitespace-nowrap">General</TabsTrigger>
              <TabsTrigger value="images" className="whitespace-nowrap">Images</TabsTrigger>
              <TabsTrigger value="pricing" className="whitespace-nowrap">Pricing & Stock</TabsTrigger>
              <TabsTrigger value="attributes" className="whitespace-nowrap">Attributes</TabsTrigger>
              <TabsTrigger value="seo" className="whitespace-nowrap">SEO</TabsTrigger>
              <TabsTrigger value="faqs" className="whitespace-nowrap">FAQs</TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>General Information</CardTitle>
              <CardDescription>
                Enter the basic details of your product.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <div className="relative">
                  {isLoadingCategories ? (
                    <div className="flex items-center space-x-2 h-10 px-3 py-2 text-sm border rounded-md">
                      <Loader2 className="animate-spin h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        Loading categories...
                      </span>
                    </div>
                  ) : (
                    <MultiSelect
                      options={categories.map((category) => ({
                        label: category.name,
                        value: category._id,
                      }))}
                      selected={formData.categories}
                      onChange={handleCategoryChange}
                      placeholder="Select categories"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  placeholder="Enter tags separated by commas (e.g., Eco, Popular, Bestseller)"
                  value={tagsInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTagsInput(value);
                    const tagsArray = value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter((tag) => tag.length > 0);
                    handleChange("tags", tagsArray);
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Separate tags with commas. These will appear on product cards.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter product description"
                  className="min-h-32"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="specifications">Specifications</Label>
                <Textarea
                  id="specifications"
                  placeholder="Enter product specifications"
                  value={formData.specifications}
                  onChange={(e) => handleChange("specifications", e.target.value)}
                  className="min-h-32"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingInformation">Shipping Information</Label>
                <Textarea
                  id="shippingInformation"
                  placeholder="Enter shipping information"
                  value={formData.shippingInformation}
                  onChange={(e) => handleChange("shippingInformation", e.target.value)}
                  className="min-h-32"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  placeholder="Enter product SKU (min 5 characters)"
                  value={formData.sku}
                  onChange={(e) => handleChange("sku", e.target.value)}
                  minLength={5}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="productionTime">Standard Production Time (Business Days)</Label>
                <Input
                  id="productionTime"
                  type="number"
                  placeholder="e.g., 10"
                  value={formData.productionTime}
                  onChange={(e) => handleChange("productionTime", parseInt(e.target.value) || "")}
                  min="1"
                />
                <p className="text-xs text-muted-foreground">
                  Number of business days required for standard production.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rushProductionTime">Rush Production Time (Business Days)</Label>
                <Input
                  id="rushProductionTime"
                  type="number"
                  placeholder="e.g., 3"
                  value={formData.rushProductionTime}
                  onChange={(e) => handleChange("rushProductionTime", parseInt(e.target.value) || "")}
                  min="1"
                />
                <p className="text-xs text-muted-foreground">
                  Number of business days required for rush production.
                </p>
              </div>

              <Separator className="my-4" />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="featured">Featured Product</Label>
                  <p className="text-sm text-muted-foreground">
                    Display this product on the homepage
                  </p>
                </div>
                <Switch
                  id="featured"
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) =>
                    handleChange("isFeatured", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="popular">Popular Product</Label>
                  <p className="text-sm text-muted-foreground">
                    Mark this product as popular for special highlighting
                  </p>
                </div>
                <Switch
                  id="popular"
                  checked={formData.isPopular}
                  onCheckedChange={(checked) => handleChange("isPopular", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="active">Active Status</Label>
                  <p className="text-sm text-muted-foreground">
                    Product will be visible on the store
                  </p>
                </div>
                <Switch
                  id="active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    handleChange("isActive", checked)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Budget Category</Label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Premium"
                      checked={formData.budgetCategory === "Premium"}
                      onChange={() => handleChange("budgetCategory", "Premium")}
                      required
                    />
                    Premium
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Best Value"
                      checked={formData.budgetCategory === "Best Value"}
                      onChange={() => handleChange("budgetCategory", "Best Value")}
                      required
                    />
                    Best Value
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Budget Friendly"
                      checked={formData.budgetCategory === "Budget Friendly"}
                      onChange={() => handleChange("budgetCategory", "Budget Friendly")}
                      required
                    />
                    Budget Friendly
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Brand</Label>
                <Select
                  value={String(formData.brand || "none")}
                  onValueChange={handleBrandChange}
                  disabled={isLoadingBrands}
                >
                  <SelectTrigger id="brand">
                    <SelectValue placeholder="Select a brand (Optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {Array.isArray(brands) ? brands.map((brand) => (
                      <SelectItem key={String(brand._id)} value={String(brand._id)}>
                        {brand.name}
                      </SelectItem>
                    )) : null}
                  </SelectContent>
                </Select>
              </div>

              <Separator className="my-4" />
              <div className="space-y-3">
                <Label>Product Icons</Label>
                <p className="text-sm text-muted-foreground">Select the icons that apply to this product.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg">
                  {AVAILABLE_ICONS.map((icon) => {
                    const isWideIcon = ['turnaround-3d', 'turnaround-5d', 'turnaround-10d', 'new-items'].includes(icon.id);
                    return (
                      <div key={icon.id} className="flex items-start gap-2 sm:gap-3 rounded-lg border p-2 sm:p-3 min-w-0">
                        <Checkbox
                          id={`icon-${icon.id}`}
                          checked={(formData.icons || []).includes(icon.id)}
                          onCheckedChange={(checked) => {
                            handleIconChange(icon.id, !!checked);
                          }}
                          className="mt-1 flex-shrink-0"
                        />
                        <label
                          htmlFor={`icon-${icon.id}`}
                          className="flex items-start gap-2 sm:gap-3 text-sm font-medium leading-none cursor-pointer min-w-0 flex-1"
                        >
                          <span className="flex items-center justify-center rounded-full !text-newprimary flex-shrink-0">
                            <icon.svg height={isWideIcon ? 20 : undefined} className={isWideIcon ? "" : "w-5 h-5 sm:w-6 sm:h-6"} />
                          </span>
                          <span className="flex flex-col text-left min-w-0">
                            <span className="text-xs sm:text-sm font-medium text-gray-900 break-words">{icon.name}</span>
                            <span className="text-xs text-muted-foreground break-words line-clamp-2">{icon.description}</span>
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator className="my-4" />
              <div className="space-y-4">
                <Label>Product Colors</Label>
                <div className="space-y-2">
                  {formData.colors.map((color: any, index: number) => {
                    const isExpanded = expandedColors.has(index);
                    return (
                      <div key={index} className="border rounded-md bg-gray-50">
                        <div className="flex items-center gap-2 p-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => {
                              const newExpanded = new Set(expandedColors);
                              if (isExpanded) {
                                newExpanded.delete(index);
                              } else {
                                newExpanded.add(index);
                              }
                              setExpandedColors(newExpanded);
                            }}
                          >
                            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </Button>
                          <div className={`w-6 h-6 rounded-full border ${color.hexCode?.toLowerCase() === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff' ? 'bg-white border-gray-300' : ''}`} style={{ backgroundColor: color.hexCode === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff' ? '#ffffff' : color.hexCode }}></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{color.name}</p>
                            <p className="text-xs text-muted-foreground">Images: {color.images.length} uploaded</p>
                          </div>
                          <Button variant="destructive" size="sm" onClick={() => handleRemoveColor(index)}>Remove</Button>
                        </div>

                        {isExpanded && (
                          <div className="p-4 border-t bg-white">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <h5 className="text-sm font-medium">Color Images</h5>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openImageDialogForColor(index)}
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add Images
                                </Button>
                              </div>

                              {color.images.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                  {color.images.map((image: any, imgIndex: number) => (
                                    <div key={imgIndex} className="relative group aspect-[15/10]">
                                      <Image
                                        src={image.url}
                                        alt={`Color image ${imgIndex + 1}`}
                                        fill
                                        className="w-full aspect-[15/10] object-cover rounded border"
                                      />
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => {
                                          const updatedColors = [...formData.colors];
                                          updatedColors[index].images = updatedColors[index].images.filter((_: any, i: number) => i !== imgIndex);
                                          handleChange('colors', updatedColors);
                                        }}
                                      >
                                        <X className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">No images uploaded for this color</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 border border-dashed rounded-lg space-y-4">
                  <h4 className="text-sm font-medium">Add a Color</h4>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Color</Label>
                      {isLoadingColors ? (
                        <div className="flex items-center space-x-2 h-10 px-3 py-2 text-sm border rounded-md">
                          <Loader2 className="animate-spin h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Loading colors...</span>
                        </div>
                      ) : predefinedColors.length === 0 ? (
                        <div className="text-center py-4 border border-dashed rounded">
                          <p className="text-sm text-muted-foreground">
                            No predefined colors available. Go to the Colors section to add colors.
                          </p>
                        </div>
                      ) : (
                        <Select
                          value={currentColor.name || ""}
                          onValueChange={(value) => {
                            const selectedColor = predefinedColors.find(c => c.name === value);
                            if (selectedColor) {
                              setCurrentColor({
                                name: selectedColor.name,
                                hexCode: selectedColor.hexCode,
                                images: []
                              });
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a predefined color" />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.isArray(predefinedColors) ? predefinedColors.map((color) => (
                              <SelectItem key={color._id} value={color.name}>
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`w-4 h-4 rounded-full border ${color.hexCode?.toLowerCase() === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff' ? 'bg-white border-gray-300' : ''}`}
                                    style={{ backgroundColor: color.hexCode === '#ffffff' || color.hexCode?.toLowerCase() === 'white' || color.hexCode === '#fff' ? '#ffffff' : color.hexCode }}
                                  />
                                  {color.name}
                                </div>
                              </SelectItem>
                            )) : null}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Button variant="outline" onClick={openImageDialogForNewColor} disabled={!currentColor.name}>
                        Select Images for Color
                      </Button>
                      {currentColor.images.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                          {currentColor.images.map((image: any, imgIndex: number) => (
                            <div key={imgIndex} className="relative aspect-[16/10]">
                              <Image
                                src={image.url}
                                alt={`Color image ${imgIndex + 1}`}
                                fill
                                className="w-full aspect-[16/10] object-cover rounded border"
                              />
                              <Button
                                variant="destructive"
                                size="sm"
                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                onClick={() => {
                                  const updatedImages = currentColor.images.filter((_: any, i: number) => i !== imgIndex);
                                  setCurrentColor({ ...currentColor, images: updatedImages });
                                }}
                              >
                                ×
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <Button
                      type="button"
                      onClick={handleAddColor}
                      disabled={!currentColor.name || predefinedColors.length === 0}
                    >
                      Add Color
                    </Button>
                  </div>
                </div>
              </div>

              {/* 4. ADD THE NEW CONTACT NUMBER INPUT FIELD HERE */}
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number for Product</Label>
                <Input
                  id="contactNumber"
                  placeholder="e.g., 02 8014 3214 (Optional)"
                  value={formData.contactNumber || ""}
                  onChange={(e) => handleChange("contactNumber", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  If provided, this number will be displayed on the product page for inquiries.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Budget Category</Label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Premium"
                      checked={formData.budgetCategory === "Premium"}
                      onChange={() => handleChange("budgetCategory", "Premium")}
                      required
                    />
                    Premium
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Best Value"
                      checked={formData.budgetCategory === "Best Value"}
                      onChange={() => handleChange("budgetCategory", "Best Value")}
                      required
                    />
                    Best Value
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="budgetCategory"
                      value="Budget Friendly"
                      checked={formData.budgetCategory === "Budget Friendly"}
                      onChange={() => handleChange("budgetCategory", "Budget Friendly")}
                      required
                    />
                    Budget Friendly
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Product Type</Label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="factoryDirect"
                      value="false"
                      checked={formData.factoryDirect === false}
                      onChange={() => handleChange("factoryDirect", false)}
                      required
                    />
                    Local Stock
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="factoryDirect"
                      value="true"
                      checked={formData.factoryDirect === true}
                      onChange={() => handleChange("factoryDirect", true)}
                      required
                    />
                    Factory Direct
                  </label>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="featured">Featured Product</Label>
                  <p className="text-sm text-muted-foreground">
                    Display this product on the homepage
                  </p>
                </div>
                <Switch
                  id="featured"
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) =>
                    handleChange("isFeatured", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="active">Active Status</Label>
                  <p className="text-sm text-muted-foreground">
                    Product will be visible on the store
                  </p>
                </div>
                <Switch
                  id="active"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    handleChange("isActive", checked)
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>
                Add images of your product (up to 10)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProductImageGallery
                images={productImages}
                onChange={handleImagesChange}
                maxImages={50}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pricing & Inventory</CardTitle>
              <CardDescription>
                Set pricing and stock information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Base Price ($)</Label>
                    <Input id="price" type="number" placeholder="0.00" value={formData.price || ""} onChange={(e) => handleChange("price", parseFloat(e.target.value) || 0)} required />
                    <p className="text-xs text-muted-foreground">This is the default price if no price brackets match.</p>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="space-y-4">
                  <Label>Price Tiers (Brackets)</Label>
                  <p className="text-sm text-muted-foreground">Enable predefined quantity tiers and set their prices.</p>
                  <div className="space-y-3">
                    {tierConfigs.map((config, index) => (
                      <div key={config.quantity} className="flex items-center gap-4 p-3 border rounded-md bg-gray-50">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={config.enabled}
                            onCheckedChange={(checked) => handleTierConfigChange(index, 'enabled', checked)}
                          />
                          <Label className="text-sm font-medium">Enable {config.quantity} units</Label>
                        </div>
                        <div className="flex-1 max-w-xs">
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Price per item"
                            value={config.price}
                            onChange={(e) => handleTierConfigChange(index, 'price', e.target.value)}
                            disabled={!config.enabled}
                          />
                        </div>
                        {config.enabled && config.price && (
                          <p className="text-sm text-muted-foreground min-w-[100px]">
                            ${parseFloat(config.price || '0').toFixed(2)}/each
                          </p>
                        )}
                        {!DEFAULT_TIER_QUANTITIES.includes(config.quantity) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveTier(config.quantity)}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    ))}
                    <div className="flex flex-wrap items-end gap-3 p-3 border rounded-md">
                      <div className="flex-1 min-w-[120px] space-y-1">
                        <Label className="text-xs font-medium">Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={newTierQuantity}
                          onChange={(e) => setNewTierQuantity(e.target.value)}
                          placeholder="e.g., 150"
                        />
                      </div>
                      <div className="flex-1 min-w-[120px] space-y-1">
                        <Label className="text-xs font-medium">Price ($)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={newTierPrice}
                          onChange={(e) => setNewTierPrice(e.target.value)}
                          placeholder="e.g., 12.99"
                        />
                      </div>
                      <Button type="button" onClick={handleAddCustomTier}>
                        Add Tier
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rushPrice">Rush Production Price (flat amount per item)</Label>
                    <Input id="rushPrice" type="number" step="0.01" placeholder="e.g., 2.50" value={formData.rushPrice || ""} onChange={(e) => handleChange("rushPrice", parseFloat(e.target.value) || undefined)} />
                    <p className="text-xs text-muted-foreground">
                      Leave empty to disable the rush option for this product.
                    </p>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="space-y-4">
                  <Label>Decoration Methods</Label>
                  <p className="text-sm text-muted-foreground">Select decoration methods and set their prices for this product.</p>
                  <div className="space-y-2">
                    {formData.decorationMethods.map((method: any, index: number) => (
                      <div key={index} className="flex items-start gap-2 p-3 border rounded-md bg-gray-50">
                        <div className="flex-1 space-y-3">
                          <p className="font-semibold">{method.name}</p>
                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Description</Label>
                            <Textarea
                              placeholder="Describe how this decoration method applies to this product."
                              value={method.details || ""}
                              onChange={(e) => {
                                const updatedMethods = [...formData.decorationMethods];
                                updatedMethods[index] = { ...updatedMethods[index], details: e.target.value };
                                handleChange('decorationMethods', updatedMethods);
                              }}
                              className="min-h-[80px]"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label htmlFor={`decoration-price-${index}`} className="text-sm">Price:</Label>
                            <Input
                              id={`decoration-price-${index}`}
                              type="number"
                              step="0.01"
                              className="w-32"
                              value={method.price}
                              onChange={(e) => {
                                const updatedMethods = [...formData.decorationMethods];
                                updatedMethods[index] = { ...updatedMethods[index], price: parseFloat(e.target.value) || 0 };
                                handleChange('decorationMethods', updatedMethods);
                              }}
                            />
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveMethod(index)}>
                          <X className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 border border-dashed rounded-lg space-y-3">
                    <h4 className="text-sm font-medium">Add Decoration Method</h4>
                    {isLoadingDecorationMethods ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="ml-2 text-sm">Loading methods...</span>
                      </div>
                    ) : decorationMethods.length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          No decoration methods available. Create some in the Decoration Methods section first.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Select Method</Label>
                          <Select
                            value={selectedMethodId}
                            onValueChange={(value) => {
                              setSelectedMethodId(value);
                              const selectedMethod = decorationMethods.find(m => m._id === value);
                              if (selectedMethod) {
                                setNewMethod({
                                  name: selectedMethod.name,
                                  price: '',
                                  details: selectedMethod.details || ''
                                });
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a decoration method" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.isArray(decorationMethods) ? decorationMethods.filter(method => method.isActive).map((method) => (
                                <SelectItem key={method._id} value={method._id}>
                                  {method.name}
                                </SelectItem>
                              )) : null}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Price per item ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={newMethod.price}
                            onChange={(e) => setNewMethod({ ...newMethod, price: e.target.value })}
                          />
                        </div>
                        {newMethod.details && (
                          <div className="space-y-2">
                            <Label>Details</Label>
                            <p className="text-sm text-muted-foreground">{newMethod.details}</p>
                          </div>
                        )}
                        <Button
                          type="button"
                          onClick={handleAddMethod}
                          disabled={!selectedMethodId || !newMethod.price}
                        >
                          Add Method
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <Label>MOQ Options</Label>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moqOption"
                        checked={formData.moqMin === 1 && formData.moqMax === 100}
                        onChange={() => { handleChange("moqMin", 1); handleChange("moqMax", 100); }}
                      />
                      1 - 100
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moqOption"
                        checked={formData.moqMin === 10 && formData.moqMax === 1000}
                        onChange={() => { handleChange("moqMin", 10); handleChange("moqMax", 1000); }}
                      />
                      10 - 1000
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moqOption"
                        checked={formData.moqMin === 100 && formData.moqMax === 10000}
                        onChange={() => { handleChange("moqMin", 100); handleChange("moqMax", 10000); }}
                      />
                      100 - 10000
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attributes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Attributes</CardTitle>
              <CardDescription>
                Add specific details like material, capacity, or certifications. These will be shown on the product page.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  {formData.attributes.map((attr: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 p-2 border rounded-md bg-gray-50">
                      <span className="font-semibold text-sm">{attr.key}:</span>
                      <span className="text-sm text-gray-700 flex-1">{attr.value}</span>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveAttribute(index)}>
                        <X className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  {formData.attributes.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No custom attributes added yet.</p>
                  )}
                </div>

                <Separator />

                <div className="p-4 border border-dashed rounded-lg space-y-3">
                  <h4 className="text-sm font-medium">Add New Attribute</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="attr-key">Attribute Name</Label>
                      <Input
                        id="attr-key"
                        placeholder="e.g., Material"
                        value={newAttribute.key}
                        onChange={(e) => setNewAttribute({ ...newAttribute, key: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="attr-value">Attribute Value</Label>
                      <Input
                        id="attr-value"
                        placeholder="e.g., 100% Cotton"
                        value={newAttribute.value}
                        onChange={(e) => setNewAttribute({ ...newAttribute, value: e.target.value })}
                      />
                    </div>
                  </div>
                  <Button type="button" onClick={handleAddAttribute}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Attribute
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Search Engine Optimization</CardTitle>
              <CardDescription>
                Manage SEO settings for this product to improve its ranking and appearance on search engines.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="metaTitle">Meta Title (Title Tag)</Label>
                <Input id="metaTitle" placeholder="Enter meta title (50-60 characters)" value={formData.seo.metaTitle || ''} onChange={(e) => handleSeoChange('metaTitle', e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="metaDescription">Meta Description</Label>
                <Textarea id="metaDescription" placeholder="Enter meta description (150-160 characters)" value={formData.seo.metaDescription || ''} onChange={(e) => handleSeoChange('metaDescription', e.target.value)} />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="h1">H1 Heading (Optional)</Label>
                <Input id="h1" placeholder="Defaults to product name if empty" value={formData.seo.h1 || ''} onChange={(e) => handleSeoChange('h1', e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageAltText">Main Image Alt Text (Optional)</Label>
                <Input id="imageAltText" placeholder="Defaults to product name if empty" value={formData.seo.imageAltText || ''} onChange={(e) => handleSeoChange('imageAltText', e.target.value)} />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="canonicalUrl">Canonical URL (Optional)</Label>
                <Input id="canonicalUrl" placeholder="Enter full URL if this page duplicates another" value={formData.seo.canonicalUrl || ''} onChange={(e) => handleSeoChange('canonicalUrl', e.target.value)} />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="noIndex">No Index Toggle</Label>
                  <p className="text-sm text-muted-foreground">Enable to hide this page from search engines.</p>
                </div>
                <Switch id="noIndex" checked={formData.seo.noIndex || false} onCheckedChange={(checked) => handleSeoChange('noIndex', checked)} />
              </div>

              <Separator />

              <h3 className="text-lg font-medium">Open Graph (Social Sharing)</h3>
              <p className="text-sm text-muted-foreground -mt-4">Customize how this product appears when shared on social media like Facebook.</p>

              <div className="space-y-2">
                <Label htmlFor="ogTitle">OG Title (Optional)</Label>
                <Input id="ogTitle" placeholder="Defaults to Meta Title" value={formData.seo.ogTitle || ''} onChange={(e) => handleSeoChange('ogTitle', e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ogDescription">OG Description (Optional)</Label>
                <Textarea id="ogDescription" placeholder="Defaults to Meta Description" value={formData.seo.ogDescription || ''} onChange={(e) => handleSeoChange('ogDescription', e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ogImage">OG Image URL (Optional)</Label>
                <Input id="ogImage" placeholder="Defaults to main product image" value={formData.seo.ogImage || ''} onChange={(e) => handleSeoChange('ogImage', e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="faqs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
              <CardDescription>
                Select FAQ templates to display on this product's page. Manage FAQ templates in the FAQ Templates section.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoadingFaqs ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading FAQ templates...</span>
                </div>
              ) : faqTemplates.length === 0 ? (
                <div className="text-center py-8 border border-dashed rounded-lg">
                  <p className="text-muted-foreground">
                    No FAQ templates available. Create some in the FAQ Templates section first.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Array.isArray(faqTemplates) ? faqTemplates.filter(faq => faq.isActive).map((faq) => (
                    <div key={faq._id} className="flex items-start gap-3 p-4 border rounded-lg bg-gray-50">
                      <Checkbox
                        id={`faq-${faq._id}`}
                        checked={(formData.faqs || []).includes(String(faq._id))}
                        onCheckedChange={(checked) => handleFaqToggle(faq._id, !!checked)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <label
                          htmlFor={`faq-${faq._id}`}
                          className="font-medium text-sm cursor-pointer"
                        >
                          {faq.question}
                        </label>
                        <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
                      </div>
                    </div>
                  )) : null}
                </div>
              )}

              {formData.faqEntries.length > 0 && (
                <div className="space-y-4 border-t pt-4">
                  <h4 className="text-sm font-semibold text-muted-foreground">Customize FAQ Content</h4>
                  {formData.faqEntries.map((entry: any, index: number) => (
                    <div key={entry.faqId || index} className="space-y-3 border rounded-lg p-4 bg-white">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">Question</Label>
                        <Input
                          value={entry.question}
                          onChange={(e) => handleFaqEntryChange(index, 'question', e.target.value)}
                          placeholder="FAQ question"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">Answer</Label>
                        <Textarea
                          value={entry.answer}
                          onChange={(e) => handleFaqEntryChange(index, 'answer', e.target.value)}
                          placeholder="FAQ answer"
                          className="min-h-[100px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Select Images for Color</DialogTitle>
            <DialogDescription>
              Choose images from the product's existing images that match this color.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
            {productImages.map((url, index) => (
              <div key={index} className="relative">
                <Image
                  src={url}
                  alt={`Product image ${index + 1}`}
                  width={150}
                  height={150}
                  className="w-full aspect-square object-cover rounded border cursor-pointer"
                  onClick={() => {
                    if (dialogSelectedImages.includes(url)) {
                      setDialogSelectedImages(prev => prev.filter(u => u !== url));
                    } else {
                      setDialogSelectedImages(prev => [...prev, url]);
                    }
                  }}
                />
                {dialogSelectedImages.includes(url) && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                    ✓
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsImageDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmImageSelection}>
              Confirm Selection
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex justify-end space-x-2">
        <Button
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Product"
          )}
        </Button>
      </div>
    </div>
  );
}