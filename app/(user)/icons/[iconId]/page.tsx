import { notFound } from "next/navigation";
import { AVAILABLE_ICONS } from "@/lib/icons";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import PageWrapper from "@/components/PageWrapper";
import { ProductCard } from "@/components/products/ProductCard";
import { Metadata } from 'next';
import Image from "next/image";

type Props = {
  params: Promise<{ iconId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { iconId } = await params;
  const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);

  if (!iconData) {
    return {
      title: "Icon Not Found",
      description: "The icon you are looking for does not exist.",
    }
  }

  return {
    title: `${iconData.name} - Xpromo`,
    description: `Browse all products with ${iconData.name}. ${iconData.description}`,
  }
}

async function getProductsByIcon(iconId: string) {
  await connectToDatabase();

  const products = await Product.find({
    icons: iconId,
    isActive: true
  })
    .populate('categories', 'name slug')
    .populate('brand', 'name slug logoUrl')
    .sort({ isPopular: -1 })
    .lean();

  return JSON.parse(JSON.stringify(products));
}

export default async function IconPage({ params }: Props) {
  const { iconId } = await params;
  const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);

  if (!iconData) {
    notFound();
  }

  const products = await getProductsByIcon(iconId);

  return (
    <PageWrapper className="max-w-7xl mx-auto">
      <BreadCrumbCustom
        currentPage={iconData.name}
        previousPages={[
          { name: "Home", url: "/" },
          { name: "Collections", url: "/allproducts" },
        ]}
      />

      <div className="py-8">
        {/* Icon Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <iconData.svg className="h-12 w-12 text-newprimary" />
            <h1 className="text-3xl md:text-4xl font-bold text-newprimary">
              {iconData.name}
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            {iconData.description}
          </p>
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <>
            <div className="mb-6">
              <p className="text-gray-600">
                Showing {products.length} product{products.length !== 1 ? 's' : ''} with this feature
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product: any) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  showAddToCart={false}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg text-newprimary font-bold">
              No products found
            </h3>
            <p className="text-muted-foreground mt-2">
              No products are currently available with this feature.
            </p>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}