import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import PageWrapper from "@/components/PageWrapper";
import Link from "next/link";
import Image from "next/image";
import Brand from "@/models/Brand";
import { connectToDatabase } from "@/lib/mongodb";

async function getBrands() {
  await connectToDatabase();
  // Fetch full brand documents now, not just names
  const brands = await Brand.find({}).sort({ name: 1 }).lean();
  return brands;
}

export default async function AllBrandsPage() {
  const brands = await getBrands();

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto py-8">
        <BreadCrumbCustom currentPage={"Brands"} previousPages={[{ name: "Home", url: "/" }]} />
        <div className="mt-8">
          <h1 className="text-4xl font-bold text-center mb-8">Shop By Brand</h1>
          {brands.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {brands.map((brand) => (
                <Link
                  key={brand?._id?.toString()}
                  href={`/brands/${brand?.slug}`}
                  className="block p-6 border rounded-lg text-center font-semibold text-lg hover:bg-gray-100 hover:shadow-md transition-all flex flex-col items-center justify-center gap-4"
                >
                  <Image src={brand.logoUrl} alt={brand?.name} width={120} height={50} className="object-contain h-12" />
                  <span>{brand.name}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No brands found.</p>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
