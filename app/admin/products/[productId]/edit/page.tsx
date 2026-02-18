"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import Image from "next/image";
import { ProductImageGallery } from "@/components/products/product-image-gallery";
import { ProductSize } from "@/types/product"; // Import from types instead of models
import { MultiSelect } from "@/components/ui/multi-select"; // Import MultiSelect component
import { Checkbox } from "@/components/ui/checkbox";
import { AVAILABLE_ICONS } from "@/lib/icons"; // Import our master icon list
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_TIER_QUANTITIES = [25, 50, 100, 250, 500, 1000];

// Define category interface
interface Category {
  _id: string;
  name: string;
}

// Define brand interface
interface Brand {
  _id: string;
  name: string;
}

// Function to generate SKU
function generateSKU(name: string): string {
  // Take first 3 characters of name (uppercase), add current timestamp
  const prefix = name.substring(0, 3).toUpperCase();
  const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
  return `${prefix}-${timestamp}`;
}

type ProductFaqEntry = {
  faqId?: string;
  question: string;
  answer: string;
};

// Define the product form data type
type ProductFormData = {
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  categories: string[];
  tags: string[];
  sizes: string[];
  images: { url: string; position: number; altText?: string }[];
  brand?: string; // Change to string to hold the Brand ID
  icons: string[]; // CORRECTED: This is now an array of strings (IDs)
  colors: { name: string; hexCode: string; images: { url: string; position: number; altText?: string }[] }[]; // UPDATED THIS
  priceTiers: { quantity: number; price: number }[]; // ADD THIS
  rushPrice?: number;                                // ADD THIS
  decorationPrice?: number;                          // ADD THIS
  attributes: { key: string; value: string }[]; // ADD THIS
  seo: { // ADD THIS WHOLE OBJECT
    metaTitle: string;
    metaDescription: string;
    h1?: string;
    imageAltText?: string;
    noIndex?: boolean;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
  };
  decorationMethods: { name: string; price: number; details?: string }[]; // ADD THIS
  isActive: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  factoryDirect: boolean;
  moqMin?: number;
  moqMax?: number;
  specifications?: string;
  shippingInformation?: string;
  sku: string;
  budgetCategory: string;
  contactNumber?: string; // ADD THIS LINE
  faqs: string[]; // Array of FAQ template IDs
  faqEntries: ProductFaqEntry[];
  productionTime: number;      // ADD THIS
  rushProductionTime: number;  // ADD THIS
};

export default function EditProductPage() {
  const params = useParams();
  const productId = params.productId as string;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("general");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]); // State for brands
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);
  const [tagsInput, setTagsInput] = useState("");
  // REMOVED: Old state for managing the icon input fields - we don't need it anymore
  // NEW state for managing the color input fields
  const [currentColor, setCurrentColor] = useState({ name: '', hexCode: '', images: [] as { url: string; position: number; altText?: string }[] });
  const [currentColorImageInput, setCurrentColorImageInput] = useState<File | null>(null);
  // NEW state for collapsible color management
  const [expandedColors, setExpandedColors] = useState<Set<number>>(new Set());
  // NEW state for managing predefined price tiers
  const [tierConfigs, setTierConfigs] = useState(
    DEFAULT_TIER_QUANTITIES.map((quantity) => ({ quantity, enabled: false, price: '' }))
  );
  const [newTierQuantity, setNewTierQuantity] = useState('');
  const [newTierPrice, setNewTierPrice] = useState('');
  // NEW state for managing attribute inputs
  const [newAttribute, setNewAttribute] = useState({ key: "", value: "" });
  // NEW state for image selection dialog
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [dialogSelectedImages, setDialogSelectedImages] = useState<string[]>([]);
  const [currentColorIndex, setCurrentColorIndex] = useState<number | null>(null);
  // NEW state for predefined colors
  const [predefinedColors, setPredefinedColors] = useState<Array<{ _id: string; name: string; hexCode: string; isActive: boolean }>>([]);
  const [isLoadingColors, setIsLoadingColors] = useState(true);
  // NEW state for FAQ templates
  const [faqTemplates, setFaqTemplates] = useState<Array<{ _id: string; question: string; answer: string; isActive: boolean }>>([]);
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(true);
  // NEW state for decoration methods
  const [decorationMethods, setDecorationMethods] = useState<Array<{ _id: string; name: string; details?: string; isActive: boolean }>>([]);
  const [isLoadingDecorationMethods, setIsLoadingDecorationMethods] = useState(true);

  const [formData, setFormData] = useState<ProductFormData>({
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
    icons: [], // CORRECTED: Initialize as an empty array of strings
    colors: [], // ADD THIS
    priceTiers: [],       // ADD THIS
    rushPrice: undefined, // ADD THIS
    decorationPrice: undefined, // ADD THIS
    attributes: [], // ADD THIS
    seo: { // ADD THIS WHOLE OBJECT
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
    decorationMethods: [], // ADD THIS
    isActive: true,
    isFeatured: false,
    isPopular: false,
    factoryDirect: false,
    moqMin: 10,
    moqMax: 1000,
    specifications: "",
    shippingInformation: "",
    sku: "",
    budgetCategory: "Best Value",
    contactNumber: "", // ADD THIS LINE
    faqs: [], // Array of FAQ template IDs
    faqEntries: [],
    productionTime: 10,       // ADD THIS (with default)
    rushProductionTime: 3,  // ADD THIS (with default)
  });

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/products/${productId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch product');
        }

        const product = await response.json();
        console.log({ product })

        const normalizedFaqEntries = (() => {
          if (Array.isArray(product.customFaqs) && product.customFaqs.length > 0) {
            return product.customFaqs.map((faq: any) => ({
              faqId: typeof faq.faqTemplate === 'string'
                ? faq.faqTemplate
                : faq.faqTemplate && typeof faq.faqTemplate === 'object' && faq.faqTemplate._id
                  ? String(faq.faqTemplate._id)
                  : "",
              question: faq.question || "",
              answer: faq.answer || "",
            }));
          }
          if (Array.isArray(product.faqs)) {
            return product.faqs.map((faq: any) => ({
              faqId: typeof faq === 'string'
                ? faq
                : faq?._id
                  ? String(faq._id)
                  : faq?.faqTemplate
                    ? String(faq.faqTemplate)
                    : "",
              question: typeof faq === 'string' ? "" : faq?.question || "",
              answer: typeof faq === 'string' ? "" : faq?.answer || "",
            }));
          }
          return [];
        })();

        const selectedFaqIds = normalizedFaqEntries
          .map((entry: any) => entry.faqId)
          .filter((id: string | undefined) => Boolean(id));

        // Extract image URLs from product.images (ensure it's an array)
        const imageUrls = Array.isArray(product.images)
          ? product.images.map((img: any) => img.url)
          : [];
        setProductImages(imageUrls);

        // Set form data from product
        setFormData({
          name: product.name || "",
          description: product.description || "",
          price: product.price || 0,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock || 0,
          categories: Array.isArray(product.categories)
            ? product.categories.map((cat: any) => cat._id || cat)
            : [],
          tags: Array.isArray(product.tags) ? product.tags : [],
          sizes: Array.isArray(product.sizes) ? product.sizes : [],
          images: Array.isArray(product.images) ? product.images : [],
          brand: typeof product.brand === 'string' ? product.brand : (product.brand && typeof product.brand === 'object' && product.brand._id) ? String(product.brand._id) : "",
          icons: Array.isArray(product.icons) ? product.icons : [], // ADD THIS
          colors: Array.isArray(product.colors)
            ? product.colors.map((color: any) => ({
              ...color,
              images: Array.isArray(color.images) ? color.images : []
            }))
            : [], // ADD THIS
          priceTiers: Array.isArray(product.priceTiers) ? product.priceTiers : [], // ADD THIS
          rushPrice: product.rushPrice,       // ADD THIS
          decorationPrice: product.decorationPrice, // ADD THIS
          attributes: Array.isArray(product.attributes) ? product.attributes : [], // ADD THIS
          seo: product.seo && typeof product.seo === 'object' ? product.seo : { // ADD THIS WHOLE OBJECT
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
          decorationMethods: Array.isArray(product.decorationMethods) ? product.decorationMethods : [], // ADD THIS
          isActive: product.isActive !== undefined ? product.isActive : true,
          isFeatured: product.isFeatured || false,
          isPopular: Boolean(product.isPopular),
          factoryDirect: product.factoryDirect || false,
          moqMin: product.moqMin || 10,
          moqMax: product.moqMax || 1000,
          specifications: product.specifications || "",
          shippingInformation: product.shippingInformation || "",
          sku: product.sku || "",
          budgetCategory: product.budgetCategory || "Best Value",
          contactNumber: product.contactNumber || "", // ADD THIS LINE
          faqs: selectedFaqIds,
          faqEntries: normalizedFaqEntries,
          productionTime: product.productionTime || 10,     // ADD THIS
          rushProductionTime: product.rushProductionTime || 3, // ADD THIS
        });

        // Set tier configs based on existing price tiers
        const existingTiers = Array.isArray(product.priceTiers) ? product.priceTiers : [];
        const baseConfigs = DEFAULT_TIER_QUANTITIES.map((quantity) => ({
          quantity,
          enabled: existingTiers.some((tier: any) => tier.quantity === quantity),
          price: existingTiers.find((tier: any) => tier.quantity === quantity)?.price?.toString() || ''
        }));
        const additionalConfigs = existingTiers
          .filter((tier: any) => !DEFAULT_TIER_QUANTITIES.includes(tier.quantity))
          .map((tier: any) => ({
            quantity: tier.quantity,
            enabled: true,
            price: tier.price?.toString() || ''
          }));
        const mergedConfigs = [...baseConfigs, ...additionalConfigs].sort((a, b) => a.quantity - b.quantity);
        setTierConfigs(mergedConfigs);

        // Set tags input from product tags
        setTagsInput((product.tags || []).join(", "));

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('Failed to load product details');
        router.push('/admin/products');
      }
    };

    fetchProduct();
  }, [productId, router]);

  useEffect(() => {
    // Fetch all categories with a high limit to ensure we get all of them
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
            hasMore = normalized.length === 100; // If we got 100, there might be more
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

      if (normalizedCategories.length === 0) {
        console.warn("No categories loaded");
      }
      setIsLoadingCategories(false);
      setIsLoadingBrands(false);
      setIsLoadingColors(false);
      setIsLoadingFaqs(false);
      setIsLoadingDecorationMethods(false);
    }).catch((error) => {
      console.error("Error loading data:", error);
      toast.error("Failed to load some data");
      // Set all to empty arrays on error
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

  // Handle form field changes
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle category change
  const handleCategoryChange = (categoryIds: string[]) => {
    setFormData((prev) => ({
      ...prev,
      categories: categoryIds.map(String),
    }));
  };

  // Handle brand change with type safety
  const handleBrandChange = (value: string) => {
    handleChange("brand", value === "none" ? "" : String(value));
  };

  // NEW: Handler for checking/unchecking an icon
  const handleIconChange = (iconId: string, checked: boolean) => {
    let currentIcons = formData.icons || [];
    let newIcons;

    if (checked) {
      // Add the icon ID if it's not already present
      newIcons = [...new Set([...currentIcons, iconId])];
    } else {
      // Remove the icon ID
      newIcons = currentIcons.filter(id => id !== iconId);
    }

    // Update the form state
    handleChange('icons', newIcons);
  };

  // NEW: Handler to upload color images (same logic as icon upload)
  const handleColorImageUpload = async (file: File, colorIndex?: number) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please select a valid image file.");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB.");
      return;
    }

    // Show loading toast
    const loadingToast = toast.loading(`Uploading ${file.name}...`);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Upload failed');
      }

      const data = await response.json();

      if (colorIndex !== undefined) {
        // Adding to existing color
        const currentColors = (formData as any).colors || [];
        const updatedColors = [...currentColors];
        if (updatedColors[colorIndex]) {
          updatedColors[colorIndex].images.push({
            url: data.url,
            position: updatedColors[colorIndex].images.length,
            altText: `${updatedColors[colorIndex].name} image ${updatedColors[colorIndex].images.length + 1}`
          });
          setFormData(prev => ({ ...prev, colors: updatedColors } as any));
        }
      } else {
        // Adding to current color being created
        setCurrentColor(prev => ({
          ...prev,
          images: [...prev.images, {
            url: data.url,
            position: prev.images.length,
            altText: `${currentColor.name} image ${prev.images.length + 1}`
          }]
        }));
      }

      // Dismiss loading toast and show success
      toast.dismiss(loadingToast);
      toast.success(`${file.name} uploaded successfully!`);
    } catch (error: any) {
      // Dismiss loading toast and show error
      toast.dismiss(loadingToast);
      toast.error(error.message || "Failed to upload color image. Please try again.");
    }
  };

  // NEW: Handler to add a color to the list
  const handleAddColor = () => {
    if (currentColor.name && currentColor.hexCode) {
      // Check if color already exists
      const colorExists = formData.colors.some((c: any) => c.name === currentColor.name && c.hexCode === currentColor.hexCode);
      if (colorExists) {
        toast.error("This color already exists in the product.");
        return;
      }

      handleChange('colors', [...formData.colors, currentColor]);
      setCurrentColor({ name: '', hexCode: '', images: [] }); // Reset input
      toast.success(`Color "${currentColor.name}" added to product`);
    } else {
      toast.error("Please select a color first.");
    }
  };

  // NEW: Handler to open image dialog for new color
  const openImageDialogForNewColor = () => {
    setDialogSelectedImages(Array.isArray(currentColor.images)
      ? currentColor.images.map(img => img.url)
      : []);
    setCurrentColorIndex(null);
    setIsImageDialogOpen(true);
  };

  // NEW: Handler to open image dialog for existing color
  const openImageDialogForColor = (index: number) => {
    const color = formData.colors[index];
    setDialogSelectedImages(Array.isArray(color.images)
      ? color.images.map(img => img.url)
      : []);
    setCurrentColorIndex(index);
    setIsImageDialogOpen(true);
  };

  // NEW: Handler to confirm image selection from dialog
  const handleConfirmImageSelection = () => {
    const selectedImageObjects = dialogSelectedImages.map((url, idx) => ({
      url,
      position: idx,
      altText: `Color image ${idx + 1}`
    }));

    if (currentColorIndex === null) {
      // New color
      setCurrentColor(prev => ({ ...prev, images: selectedImageObjects }));
    } else {
      // Existing color
      const updatedColors = [...formData.colors];
      updatedColors[currentColorIndex].images = selectedImageObjects;
      handleChange('colors', updatedColors);
    }

    setIsImageDialogOpen(false);
  };

  // NEW: Handler to remove a color
  const handleRemoveColor = (index: number) => {
    const updatedColors = formData.colors.filter((_, i) => i !== index);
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

  // NEW: Handler to update tier configs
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

  // NEW: Handler to add an attribute to the list
  const handleAddAttribute = () => {
    if (newAttribute.key.trim() && newAttribute.value.trim()) {
      handleChange('attributes', [...formData.attributes, newAttribute]);
      setNewAttribute({ key: "", value: "" }); // Reset the input fields
    } else {
      toast.error("Please provide both an attribute name and value.");
    }
  };

  // NEW: Handler to remove an attribute
  const handleRemoveAttribute = (index: number) => {
    const updatedAttributes = formData.attributes.filter((_, i) => i !== index);
    handleChange('attributes', updatedAttributes);
  };

  // NEW: State for managing the decoration method inputs
  const [newMethod, setNewMethod] = useState({ name: '', price: '', details: '' });
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');

  // NEW: Handler to add a decoration method
  const handleAddMethod = () => {
    const price = parseFloat(newMethod.price);
    if (newMethod.name.trim() && !isNaN(price) && price >= 0) {
      // Check if method already exists
      const methodExists = formData.decorationMethods.some(m => m.name === newMethod.name);
      if (methodExists) {
        toast.error("This decoration method is already added to the product.");
        return;
      }

      handleChange('decorationMethods', [...formData.decorationMethods, { ...newMethod, price }]);
      setNewMethod({ name: '', price: '', details: '' }); // Reset inputs
      setSelectedMethodId(''); // Reset selected method
    } else {
      toast.error("Please select a method and enter a valid price.");
    }
  };

  // NEW: Handler to remove a method
  const handleRemoveMethod = (index: number) => {
    const updatedMethods = formData.decorationMethods.filter((_, i) => i !== index);
    handleChange('decorationMethods', updatedMethods);
  };


  // NEW: Handler to toggle FAQ selection
  const handleFaqToggle = (faqId: string, checked: boolean) => {
    setFormData(prev => {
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
          faqEntries: [...prev.faqEntries.filter(entry => entry.faqId !== faqId), newEntry],
        };
      }
      return {
        ...prev,
        faqs: currentFaqs.filter(id => id !== faqId),
        faqEntries: prev.faqEntries.filter(entry => entry.faqId !== faqId),
      };
    });
  };

  const handleFaqEntryChange = (index: number, field: 'question' | 'answer', value: string) => {
    setFormData(prev => {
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

  // NEW: A specific handler for nested SEO fields
  const handleSeoChange = (field: keyof ProductFormData['seo'], value: any) => {
    setFormData(prev => ({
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
      altText: formData.name || "Product image"
    }));

    setFormData(prev => ({
      ...prev,
      images: mappedImages
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    console.log({ formData })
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
        .filter(entry => entry.faqId)
        .map((entry) => ({
          faqTemplate: entry.faqId,
          question: entry.question || "",
          answer: entry.answer || "",
        }));

      const payload = {
        ...formValues,
        customFaqs: customFaqPayload,
      };

      // Update the product via API
      const response = await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update product');
      }

      toast.success("Product updated successfully!");

      // Return to the product list
      router.push('/admin');

    } catch (error: any) {
      toast.error(error.message || "Failed to update product");
      console.error("Error updating product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading product data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-6 px-4 sm:px-6 md:pl-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-16 sm:pt-0">
        <h1 className="text-2xl sm:text-3xl font-bold">Edit Product</h1>
        <div className="flex space-x-2 w-full sm:w-auto">
          <Button variant="outline" onClick={() => router.back()} disabled={isSubmitting} className="flex-1 sm:flex-initial">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="flex-1 sm:flex-initial">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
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
                Edit the basic details of your product.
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
                      options={Array.isArray(categories) && categories.length > 0 ? categories.map((category: any) => ({
                        label: category.name || '',
                        value: String(category._id || category.id || ''),
                      })).filter((opt: any) => opt.value && opt.label) : []}
                      selected={formData.categories.map(String)}
                      onChange={handleCategoryChange}
                      placeholder={categories.length === 0 ? "No categories available" : "Select categories"}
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
                  value={formData.specifications || ""}
                  onChange={(e) => handleChange("specifications", e.target.value)}
                  className="min-h-32"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingInformation">Shipping Information</Label>
                <Textarea
                  id="shippingInformation"
                  placeholder="Enter shipping information"
                  value={formData.shippingInformation || ""}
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

              {/* 4. ADD THE NEW CONTACT NUMBER INPUT FIELD HERE */}
              {/* <div className="space-y-2">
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
              </div> */}

              {/* Production Time Inputs */}
              <div className="space-y-2">
                <Label htmlFor="productionTime">Standard Production Time (Business Days)</Label>
                <Input
                  id="productionTime"
                  type="number"
                  placeholder="e.g., 10"
                  value={formData.productionTime}
                  onChange={(e) => handleChange("productionTime", parseInt((e.target.value)) || "")}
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
                  onChange={(e) => handleChange("rushProductionTime", parseInt((e.target.value)) || "")}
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
                  onCheckedChange={(checked) => handleChange("isFeatured", checked)}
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
                  onCheckedChange={(checked) => handleChange("isActive", checked)}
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

              {/* 5. REPLACE the old icon management UI with the new checkbox list */}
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

              {/* RESTORE ORIGINAL COLOR MANAGEMENT UI WITH PREDEFINED COLORS */}
              <Separator className="my-4" />
              <div className="space-y-4">
                <Label>Product Colors</Label>
                <div className="space-y-2">
                  {formData.colors.map((color, index) => {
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
                                  {color.images.map((image, imgIndex) => (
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
                                          updatedColors[index].images = updatedColors[index].images.filter((_, i) => i !== imgIndex);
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

                {/* ADD COLOR CARD */}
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

                    {/* Color Images Selection */}
                    <div className="space-y-2">
                      <Button variant="outline" onClick={openImageDialogForNewColor} disabled={!currentColor.name}>
                        Select Images for Color
                      </Button>
                      {currentColor.images.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                          {currentColor.images.map((image, imgIndex) => (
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
                                  const updatedImages = currentColor.images.filter((_, i) => i !== imgIndex);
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
              <CardDescription>
                Add or edit images of your product (up to 10)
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
                Update pricing and stock information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Main Price Input (can be used as a fallback) */}
                  <div className="space-y-2">
                    <Label htmlFor="price">Base Price ($)</Label>
                    <Input id="price" type="number" placeholder="0.00" value={formData.price || ""} onChange={(e) => handleChange("price", parseFloat(e.target.value) || 0)} required />
                    <p className="text-xs text-muted-foreground">This is the default price if no price brackets match.</p>
                  </div>
                </div>

                <Separator className="my-6" />

                {/* NEW: Price Tiers (Brackets) Management */}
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

                {/* NEW: Rush and Decoration Pricing */}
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

                {/* NEW: Decoration Methods Management UI */}
                <div className="space-y-4">
                  <Label>Decoration Methods</Label>
                  <p className="text-sm text-muted-foreground">Select decoration methods and set their prices for this product.</p>
                  <div className="space-y-2">
                    {formData.decorationMethods.map((method, index) => (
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
                        onChange={() => setFormData(prev => ({ ...prev, moqMin: 1, moqMax: 100 }))}
                      />
                      1 - 100
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moqOption"
                        checked={formData.moqMin === 10 && formData.moqMax === 1000}
                        onChange={() => setFormData(prev => ({ ...prev, moqMin: 10, moqMax: 1000 }))}
                      />
                      10 - 1000
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moqOption"
                        checked={formData.moqMin === 100 && formData.moqMax === 10000}
                        onChange={() => setFormData(prev => ({ ...prev, moqMin: 100, moqMax: 10000 }))}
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
                {/* List of existing attributes */}
                <div className="space-y-2">
                  {formData.attributes.map((attr, index) => (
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

                {/* Form to add a new attribute */}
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

        {/* ADD THIS NEW TABSCONTENT BLOCK FOR SEO */}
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

        {/* UPDATED TABSCONTENT BLOCK FOR FAQs */}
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
                  {formData.faqEntries.map((entry, index) => (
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

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>

      {/* Image Selection Dialog */}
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
    </div>
  );
}
