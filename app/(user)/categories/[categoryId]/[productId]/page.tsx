

import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/products/productDetails/product-details";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import ProductStructuredData from "@/components/products/ProductStructuredData";
import BreadcrumbStructuredData from "@/components/structured-data/BreadcrumbStructuredData";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { connectToDatabase } from "@/lib/mongodb";
import { Metadata, ResolvingMetadata } from 'next';
import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import PageWrapper from "@/components/PageWrapper";
import mongoose from "mongoose";

// --- Data Fetching Function ---
async function getProductData(productId: string) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return null;
  }
  await connectToDatabase();
  const product = await Product.findById(productId)
    .populate('categories', 'name slug')
    .populate('brand', 'name slug logoUrl')
    .populate('faqs', 'question answer')
    .lean();

  if (!product) {
    return null;
  }

  const productJSON = JSON.parse(JSON.stringify(product));

  if (productJSON.brand && typeof productJSON.brand === 'object') {
    productJSON.brand = {
      _id: productJSON.brand._id?.toString(),
      name: productJSON.brand.name,
      slug: productJSON.brand.slug,
      logoUrl: productJSON.brand.logoUrl
    };
  }

  const normalizedFaqs = Array.isArray(productJSON.customFaqs)
    ? productJSON.customFaqs.map((faq: any) => ({
      question: faq.question || "",
      answer: faq.answer || "",
    }))
    : [];

  productJSON.faqs = normalizedFaqs;

  return productJSON;
}

// --- SEO Metadata Generation ---
type Props = {
  params: Promise<{ productId: string; categoryId: string }>
}

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const { productId } = await params;
  const product = await getProductData(productId);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The product you are looking for does not exist.",
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://xpromo.com.au';
  const canonicalUrl = product.seo?.canonicalUrl || `${baseUrl}/categories/${(await params).categoryId}/${(await params).productId}`;
  const mainImage = product.images?.[0]?.url || `${baseUrl}/xpromo.png`;

  return {
    title: product.seo?.metaTitle || product.name,
    description: product.seo?.metaDescription || product.description.substring(0, 160),
    keywords: product.tags,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: product.seo?.noIndex ? false : true,
      follow: product.seo?.noIndex ? false : true,
    },
    openGraph: {
      title: product.seo?.ogTitle || product.seo?.metaTitle || product.name,
      description: product.seo?.ogDescription || product.seo?.metaDescription || product.description.substring(0, 160),
      url: canonicalUrl,
      siteName: 'Xpromo',
      images: [
        {
          url: product.seo?.ogImage || mainImage,
          width: 1200,
          height: 630,
          alt: product.seo?.imageAltText || product.name,
        },
      ],
      locale: 'en_AU',
      type: 'website', // Should be 'product' but 'website' is a safe fallback
    },
  }
}


// --- The Page Component (Server Component) ---
export default async function ProductPage({ params }: Props) {
  const { productId, categoryId } = await params;
  const product = await getProductData(productId);

  if (!product) {
    notFound();
  }

  const categoryName = product.categories?.[0]?.name || "Products";

  // Use H1 from SEO data or fallback to product name
  const h1Content = product.seo?.h1 || product.name;

  return (
    <PageWrapper className="max-w-7xl mx-auto p-2 sm:p-5">
      <BreadCrumbCustom
        currentPage={product.name}
        previousPages={[
          { name: "HOME", url: "/" },
          { name: "Collections", url: "/collections" },
          { name: categoryName.toUpperCase(), url: `/categories/${(await params).categoryId}` },
        ]}
      />

      {product && (
        <>
          <ProductStructuredData product={product} />
          <BreadcrumbStructuredData
            items={[
              { name: "Home", url: "/" },
              { name: "Collections", url: "/collections" },
              { name: categoryName, url: `/categories/${(await params).categoryId}` },
              { name: product.name, url: `/categories/${(await params).categoryId}/${(await params).productId}` },
            ]}
          />
        </>
      )}

      {/* Always use the main ProductDetails component with enhanced features */}
      <ProductDetails product={product} />
      {/* <RelatedProducts categoryName={categoryName} currentProductId={(await params).productId} /> */}
    </PageWrapper>
  );
}