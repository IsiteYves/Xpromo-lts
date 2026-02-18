import mongoose, { Document, Schema } from 'mongoose';
import './Category';
import './Brand';
import './FAQ';

// Interfaces
export interface IProductImage {
  url: string;
  altText?: string;
  position: number;
}

export interface IProductColor {
  name: string;
  hexCode: string;
  images: IProductImage[]; // Multiple images per color
}

// REMOVED: Old IIcon interface - we now use a simple string array

// NEW: Interface for a custom attribute
export interface IAttribute {
  key: string; // e.g., "Material"
  value: string; // e.g., "100% Organic Cotton"
}

// NEW: Interface for SEO fields
export interface ISEO {
  metaTitle: string;
  metaDescription: string;
  h1?: string; // Optional, can fall back to product name
  imageAltText?: string;
  noIndex?: boolean;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

// NEW: Interface for a Decoration Method
export interface IDecorationMethod {
  name: string;
  price: number;
  details?: string;
}

export interface IProductFaqEntry {
  faqTemplate?: mongoose.Types.ObjectId;
  question: string;
  answer: string;
}

export interface IPriceTier {
  quantity: number;
  price: number;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: IProductImage[];
  categories: mongoose.Types.ObjectId[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  brand?: mongoose.Types.ObjectId; // CHANGE THIS LINE from string to ObjectId
  icons?: string[]; // CORRECTED: This should be an array of strings
  factoryDirect: boolean;
  budgetCategory: string;
  // Virtual methods
  isOnSale: boolean;
  discountPercentage: number | null;
  sku: string;
  // Instance methods
  getMainImage(): Promise<string>;
  showMOQ?: boolean;
  moqMin?: number;
  moqMax?: number;
  specifications?: string;
  shippingInformation?: string;
  // New fields for enhanced product page
  colors?: IProductColor[];
  priceTiers?: IPriceTier[];
  rushPrice?: number;
  decorationPrice?: number;
  productionTime?: number; // in business days
  rushProductionTime?: number; // in business days
  contactNumber?: string;
  faqs?: mongoose.Types.ObjectId[];
  customFaqs?: IProductFaqEntry[];
  attributes?: IAttribute[]; // ADD THIS LINE
  seo?: ISEO; // ADD THIS LINE
  decorationMethods?: IDecorationMethod[]; // ADD THIS LINE
}

// Schemas
const ProductImageSchema = new Schema<IProductImage>({
  url: { type: String, required: true },
  altText: { type: String },
  position: { type: Number, default: 0 }
}, { _id: false });

const ProductColorSchema = new Schema<IProductColor>({
  name: { type: String, required: true },
  hexCode: { type: String, required: true },
  images: [ProductImageSchema]
}, { _id: false });

const PriceTierSchema = new Schema<IPriceTier>({
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }
}, { _id: false });

// REMOVED: Old IconSchema - we now use a simple string array

// NEW: Schema for an attribute
const AttributeSchema = new Schema<IAttribute>({
  key: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

// NEW: Schema for SEO fields
const SEOSchema = new Schema<ISEO>({
  metaTitle: { type: String, trim: true },
  metaDescription: { type: String, trim: true },
  h1: { type: String, trim: true },
  imageAltText: { type: String, trim: true },
  noIndex: { type: Boolean, default: false },
  canonicalUrl: { type: String, trim: true },
  ogTitle: { type: String, trim: true },
  ogDescription: { type: String, trim: true },
  ogImage: { type: String, trim: true },
}, { _id: false });

// NEW: Schema for a Decoration Method
const DecorationMethodSchema = new Schema<IDecorationMethod>({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  details: { type: String },
}, { _id: false });

const ProductFaqEntrySchema = new Schema<IProductFaqEntry>({
  faqTemplate: { type: Schema.Types.ObjectId, ref: 'FAQ' },
  question: { type: String, required: true },
  answer: { type: String, required: true },
}, { _id: false });

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    images: [ProductImageSchema],
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand' }, // CHANGE THIS LINE
    icons: { type: [String], default: [] }, // CORRECTED: Store an array of strings
    factoryDirect: { type: Boolean, default: false },
    budgetCategory: { type: String, required: true },
    sku: { type: String,required: true, unique: true },
    showMOQ: { type: Boolean, default: false },
    moqMin: { type: Number, default: 100 },
    moqMax: { type: Number, default: 1000 },
    specifications: { type: String, default: "" },
    shippingInformation: { type: String, default: "" },
    // New fields for enhanced product page
    colors: [ProductColorSchema],
    priceTiers: [PriceTierSchema],
    rushPrice: { type: Number },
    decorationPrice: { type: Number },
    productionTime: { type: Number, default: 10 }, // in business days
    rushProductionTime: { type: Number, default: 3 }, // in business days
    contactNumber: { type: String },
    faqs: [{ type: Schema.Types.ObjectId, ref: 'FAQ' }],
    customFaqs: [ProductFaqEntrySchema],
    attributes: [AttributeSchema], // ADD THIS LINE
    seo: SEOSchema, // ADD THIS LINE
    decorationMethods: [DecorationMethodSchema], // ADD THIS LINE
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for faster queries
ProductSchema.index({ name: 'text', description: 'text' });
// ProductSchema.index({ slug: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ isPopular: 1 });
ProductSchema.index({ categories: 1 });
ProductSchema.index({ tags: 1 });

// Virtual properties
ProductSchema.virtual('isOnSale').get(function (this: IProduct) {
  return this.compareAtPrice != null && this.compareAtPrice > this.price;
});

ProductSchema.virtual('discountPercentage').get(function (this: IProduct) {
  if (!this.isOnSale || !this.compareAtPrice) return null;
  return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
});

// Instance methods
ProductSchema.methods.getMainImage = async function (this: IProduct): Promise<string> {
  const mainImage = this.images.find(img => img.position === 0);
  return mainImage ? mainImage.url : '';
};

// Create the model
const Product = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
