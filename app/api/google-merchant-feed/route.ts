import { NextRequest, NextResponse } from 'next/server';
import Product, { IProduct } from '@/models/Product';
import Category from '@/models/Category'; // Ensure Category model is registered
import Brand from '@/models/Brand'; // Ensure Brand model is registered
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';

// Helper interface for the populated product
interface PopulatedProduct extends Omit<IProduct, 'categories' | 'brand'> {
  categories: { _id: string; name: string; slug: string }[];
  brand: { _id: string; name: string } | null;
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Helper function to escape special characters for XML
const escapeXml = (unsafe: string | number | null | undefined): string => {
  if (unsafe === null || unsafe === undefined) return '';
  const str = String(unsafe);
  return str.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
};

// Generate Google Merchant Center Product Feed (RSS 2.0 / XML format)
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    // Fetch products with lean() for performance
    const products = await Product.find({ isActive: true })
      .populate('categories', 'name slug')
      .populate('brand', 'name')
      .sort({ isPopular: -1 })
      .lean() as unknown as PopulatedProduct[];

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://xpromo.com.au';

    // Header
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Xpromo Products Feed</title>
    <link>${baseUrl}</link>
    <description>Promotional Products - Factory Direct &amp; Local Stock</description>
`;

    for (const product of products) {
      // 1. DYNAMIC CATEGORY HANDLING
      // Get primary category info safely
      const hasCategory = product.categories && product.categories.length > 0;
      const primaryCategoryName = hasCategory ? product.categories[0].name : 'Promotional Products';
      const primaryCategorySlug = hasCategory ? product.categories[0].slug : 'general';

      // 2. CORRECT URL CONSTRUCTION
      // Using slug is better for SEO than ID. Structure matches: /categories/[category-slug]/[product-slug]
      // If your site strictly uses IDs in URLs, change ${product.slug} to ${product._id}
      const productUrl = `${baseUrl}/categories/${primaryCategorySlug}/${product._id}`;
      
      const imageUrl = product.images && product.images.length > 0
        ? product.images[0].url
        : `${baseUrl}/placeholder.svg`;

      // 3. DESCRIPTION CLEANING
      // Remove HTML tags, then escape XML entities
      const rawDescription = product.description 
        ? product.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() 
        : '';
      const description = escapeXml(rawDescription);
      
      const title = escapeXml(product.name.substring(0, 150));
      
      // Prefer SEO description if available, otherwise use truncated body
      const seoDescription = product.seo?.metaDescription 
        ? escapeXml(product.seo.metaDescription) 
        : description.substring(0, 5000);

      const availability = 'in_stock'; 
      const condition = 'new';
      const brandName = product.brand ? product.brand.name : 'Xpromo';

      // Pricing Logic
      const currentPriceVal = product.price;
      const compareAtPriceVal = product.compareAtPrice || 0;
      const isOnSale = compareAtPriceVal > currentPriceVal;

      const priceOutput = isOnSale ? compareAtPriceVal.toFixed(2) : currentPriceVal.toFixed(2);
      const salePriceOutput = isOnSale ? currentPriceVal.toFixed(2) : null;

      xml += `    <item>
      <g:id>${product.sku || product._id}</g:id>
      <g:title>${title}</g:title>
      <g:description>${seoDescription}</g:description>
      <g:link>${productUrl}</g:link>
      <g:image_link>${imageUrl}</g:image_link>`;

      // Additional Images (Limit 10)
      if (product.images && product.images.length > 1) {
        for (let i = 1; i < Math.min(product.images.length, 11); i++) {
          xml += `
      <g:additional_image_link>${product.images[i].url}</g:additional_image_link>`;
        }
      }

      xml += `
      <g:availability>${availability}</g:availability>
      <g:price>${priceOutput} AUD</g:price>`;

      if (isOnSale && salePriceOutput) {
        xml += `
      <g:sale_price>${salePriceOutput} AUD</g:sale_price>`;
      }

      xml += `
      <g:brand>${escapeXml(brandName)}</g:brand>
      <g:condition>${condition}</g:condition>
      <g:google_product_category>Promotional Products</g:google_product_category>
      <g:product_type>Promotional Products &gt; ${escapeXml(primaryCategoryName)}</g:product_type>`;

      // Custom Labels
      xml += `
      <g:custom_label_0>${product.factoryDirect ? 'Factory Direct' : 'Local Stock'}</g:custom_label_0>
      <g:custom_label_1>${escapeXml(product.budgetCategory || '')}</g:custom_label_1>`;

      if (product.isFeatured) {
        xml += `
      <g:custom_label_2>Featured</g:custom_label_2>`;
      }

      if (product.tags && product.tags.length > 0) {
        xml += `
      <g:custom_label_3>${escapeXml(product.tags[0])}</g:custom_label_3>`;
      }

      // Color
      if (product.colors && product.colors.length > 0) {
        const colorNames = product.colors.map(c => c.name).join('/');
        xml += `
      <g:color>${escapeXml(colorNames)}</g:color>`;
      }

      // 4. ATTRIBUTES FIX
      // Map known attributes to specific tags, put others in product_detail
      if (product.attributes && product.attributes.length > 0) {
        for (const attr of product.attributes.slice(0, 10)) {
          const keyLower = attr.key.toLowerCase();
          
          if (keyLower === 'material') {
            xml += `
      <g:material>${escapeXml(attr.value)}</g:material>`;
          } else if (keyLower === 'pattern') {
            xml += `
      <g:pattern>${escapeXml(attr.value)}</g:pattern>`;
          } else if (keyLower === 'size') {
             xml += `
      <g:size>${escapeXml(attr.value)}</g:size>`;
          } else {
            // Correct way to pass custom attributes to GMC
            xml += `
      <g:product_detail>
        <g:attribute_name>${escapeXml(attr.key)}</g:attribute_name>
        <g:attribute_value>${escapeXml(attr.value)}</g:attribute_value>
      </g:product_detail>`;
          }
        }
      }

      // Decoration Methods (Custom attribute)
      if (product.decorationMethods && product.decorationMethods.length > 0) {
        const decorationNames = product.decorationMethods.map(d => d.name).join(', ');
        xml += `
      <g:product_detail>
        <g:attribute_name>Decoration Methods</g:attribute_name>
        <g:attribute_value>${escapeXml(decorationNames)}</g:attribute_value>
      </g:product_detail>`;
      }

      // Shipping & Production Specs
      if (product.productionTime) {
         // Using custom label or description for this, as strict shipping tags rely on Merchant Center settings
         // Alternatively use product_detail
         xml += `
      <g:product_detail>
        <g:attribute_name>Production Time</g:attribute_name>
        <g:attribute_value>${product.productionTime} days</g:attribute_value>
      </g:product_detail>`;
      }

      // Identifiers
      // Since these are promotional products, they often don't have MPN/GTIN
      xml += `
      <g:identifier_exists>no</g:identifier_exists>`;

      // Basic Shipping
      xml += `
      <g:shipping_weight>0.5 kg</g:shipping_weight>
      <g:shipping>
        <g:country>AU</g:country>
        <g:service>Standard</g:service>
        <g:price>0.00 AUD</g:price>
      </g:shipping>`;

      // MOQ (Multipack logic is usually closest for bulk items)
      if (product.showMOQ && product.moqMin) {
        xml += `
      <g:multipack>${product.moqMin}</g:multipack>`;
      }

      xml += `
      <g:age_group>adult</g:age_group>
      <g:gender>unisex</g:gender>
    </item>
`;
    }

    xml += `  </channel>
</rss>`;

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    });
  } catch (error: any) {
    console.error('Error generating Google Merchant feed:', error);
    return NextResponse.json(
      { error: 'Failed to generate product feed', details: error.message },
      { status: 500 }
    );
  }
}