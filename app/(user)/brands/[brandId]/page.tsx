import React from "react";
import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import PageWrapper from "@/components/PageWrapper";
import { ProductCard } from "@/components/products/ProductCard";
import Brand, { IBrand } from "@/models/Brand";
import Product, { IProduct } from "@/models/Product";
import { connectToDatabase } from "@/lib/mongodb";
import Image from "next/image";
import Link from "next/link";

async function getBrandAndProducts(brandSlug: string) {
  await connectToDatabase();

  // Find the brand by slug
  const brand = await Brand.findOne({ slug: brandSlug }).lean() as IBrand & { _id: string } | null;
  if (!brand) {
    return { brand: null, products: [] };
  }

  // Find products that belong to this brand
  const products = await Product.find({
    brand: brand._id,
    isActive: true
  })
    .populate('categories', 'name slug')
    .populate('brand', 'name slug logoUrl')
    .sort({ isPopular: -1 })
    .lean();


  // FIX: Convert the data to be serializable
  // This ensures all complex objects like ObjectId and Date are converted to simple strings
  // before being passed from the Server Component to a Client Component.
  const plainBrand = JSON.parse(JSON.stringify(brand));
  const plainProducts = JSON.parse(JSON.stringify(products));

  return { brand: plainBrand, products: plainProducts };
}

type BrandPageProps = {
  params: Promise<{ brandId: string }>;
};

export default async function BrandPage({ params }: BrandPageProps) {
  const { brandId } = await params;
  const { brand, products } = await getBrandAndProducts(brandId);

  if (!brand) {
    return (
      <PageWrapper>
        <BreadCrumbCustom
          currentPage="Brand Not Found"
          previousPages={[
            { name: "Home", url: "/" },
            { name: "Brands", url: "/brands" },
          ]}
        />
        <p className="text-center mt-8">
          Brand not found!
        </p>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <BreadCrumbCustom
        currentPage={brand.name}
        previousPages={[
          { name: "Home", url: "/" },
          { name: "Brands", url: "/brands" },
        ]}
      />

      <div className="max-w-7xl mx-auto py-8">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Image
              src={brand.logoUrl}
              alt={brand.name}
              width={120}
              height={50}
              className="object-contain h-16"
            />
          </div>
          <h1 className="text-4xl font-bold mb-4">{brand.name}</h1>
          <p className="text-lg text-muted-foreground">
            Discover all {brand.name} products available in our collection
          </p>
        </div>

        {/* Products Grid */}
        {products?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {products.map((product: any) => (
              <ProductCard
                showAddToCart={false}
                key={product._id}
                product={product}
                linkHref={`/categories/${product.categories?.[0]?.slug || 'products'}/${product._id}`}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">
              No products found for {brand.name} at the moment.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Check back later for new arrivals!
            </p>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
