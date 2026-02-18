import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Product from '@/models/Product';
import Category from '@/models/Category'; // Add Category import
import Brand from '@/models/Brand'; // Import Brand model to ensure it's registered
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';

// GET - Fetch a single product by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    // Make sure we're connected to the database
    await connectToDatabase();

    const { productId } = await params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: 'Invalid product ID format' },
        { status: 400 }
      );
    }

    // Make sure mongoose is connected before executing the query
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database connection not ready');
    }

    const product = await Product.findById(productId)
      .populate({
        path: 'brand',
        select: 'name slug logoUrl'
      })
      .populate({
        path: 'faqs',
        select: 'question answer'
      });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const productObj = product.toObject();
    if (productObj.brand && typeof productObj.brand === 'object' && '_id' in productObj.brand) {
      productObj.brand = productObj.brand._id.toString();
    }

    const normalizedCustomFaqs = Array.isArray(productObj.customFaqs)
      ? productObj.customFaqs.map((faq: any) => ({
        faqTemplate: faq.faqTemplate ? faq.faqTemplate.toString() : undefined,
        question: faq.question || "",
        answer: faq.answer || "",
      }))
      : [];

    let normalizedFaqs = normalizedCustomFaqs;

    if (Array.isArray(productObj.faqs) && productObj.faqs.length > 0) {
      const populatedFaqs = productObj.faqs.map((faq: any) => {
        if (typeof faq === 'string') {
          return {
            faqTemplate: faq,
            question: "",
            answer: "",
          };
        }
        return {
          faqTemplate: faq?._id ? faq._id.toString() : faq?.faqTemplate ? faq.faqTemplate.toString() : undefined,
          question: faq?.question || "",
          answer: faq?.answer || "",
        };
      });
      normalizedFaqs = [...normalizedCustomFaqs, ...populatedFaqs];
    }

    productObj.customFaqs = normalizedCustomFaqs;
    productObj.faqs = normalizedFaqs;

    return NextResponse.json(productObj);
  } catch (error: any) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product', message: error.message },
      { status: 500 }
    );
  }
}

// PATCH - Update a product by ID
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    // Make sure we're connected to the database
    await connectToDatabase();

    const { productId } = await params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: 'Invalid product ID format' },
        { status: 400 }
      );
    }

    // Make sure mongoose is connected before executing the query
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database connection not ready');
    }

    const body = await request.json();

    // If name is being updated, update slug also (unless slug is explicitly provided)
    if (body.name && !body.slug) {
      body.slug = slugify(body.name, { lower: true, strict: true });
    }

    // Check if the new slug already exists (for another product)
    if (body.slug) {
      const existingProduct = await Product.findOne({
        slug: body.slug,
        _id: { $ne: productId }
      });

      if (existingProduct) {
        return NextResponse.json(
          { error: 'A product with this slug already exists' },
          { status: 400 }
        );
      }
    }

    // Before updating product:
    body.showMOQ = typeof body.showMOQ === "boolean" ? body.showMOQ : false;
    body.moqMin = typeof body.moqMin === "number" ? body.moqMin : 100;
    body.moqMax = typeof body.moqMax === "number" ? body.moqMax : 1000;
    body.specifications = typeof body.specifications === "string" ? body.specifications : "";
    body.shippingInformation = typeof body.shippingInformation === "string" ? body.shippingInformation : "";
    // Ensure icons is always an array of strings
    body.icons = Array.isArray(body.icons) ? body.icons : [];

    if (Array.isArray(body.customFaqs)) {
      body.customFaqs = body.customFaqs.map((faq: any) => ({
        faqTemplate: faq.faqTemplate && mongoose.Types.ObjectId.isValid(faq.faqTemplate)
          ? faq.faqTemplate
          : undefined,
        question: faq.question || "",
        answer: faq.answer || "",
      }));
    }

    // Create a clean update object to avoid schema casting issues
    const updateData: any = {};

    // Explicitly set each field to avoid casting issues
    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price !== undefined) updateData.price = body.price;
    if (body.compareAtPrice !== undefined) updateData.compareAtPrice = body.compareAtPrice;
    if (body.stock !== undefined) updateData.stock = body.stock;
    if (body.categories !== undefined) updateData.categories = body.categories;
    if (body.tags !== undefined) updateData.tags = body.tags;
    if (body.sizes !== undefined) updateData.sizes = body.sizes;
    if (body.images !== undefined) updateData.images = body.images;
    if (body.brand !== undefined) {
      if (body.brand && mongoose.Types.ObjectId.isValid(body.brand)) {
        updateData.brand = body.brand;
      } else {
        updateData.brand = null;
      }
    } if (body.icons !== undefined) updateData.icons = body.icons; // This is now an array of strings
    if (body.colors !== undefined) updateData.colors = body.colors;
    if (body.priceTiers !== undefined) updateData.priceTiers = body.priceTiers;
    if (body.rushPrice !== undefined) updateData.rushPrice = body.rushPrice;
    if (body.decorationPrice !== undefined) updateData.decorationPrice = body.decorationPrice;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    if (body.isFeatured !== undefined) updateData.isFeatured = body.isFeatured;
    if (body.isPopular !== undefined) updateData.isPopular = Boolean(body.isPopular);
    if (body.factoryDirect !== undefined) updateData.factoryDirect = body.factoryDirect;
    if (body.moqMin !== undefined) updateData.moqMin = body.moqMin;
    if (body.moqMax !== undefined) updateData.moqMax = body.moqMax;
    if (body.specifications !== undefined) updateData.specifications = body.specifications;
    if (body.shippingInformation !== undefined) updateData.shippingInformation = body.shippingInformation;
    if (body.sku !== undefined) updateData.sku = body.sku;
    if (body.budgetCategory !== undefined) updateData.budgetCategory = body.budgetCategory;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.showMOQ !== undefined) updateData.showMOQ = body.showMOQ;
    if (body.productionTime !== undefined) updateData.productionTime = body.productionTime;
    if (body.rushProductionTime !== undefined) updateData.rushProductionTime = body.rushProductionTime;
    if (body.contactNumber !== undefined) updateData.contactNumber = body.contactNumber;
    if (body.faqs !== undefined) updateData.faqs = body.faqs;
    if (body.attributes !== undefined) updateData.attributes = body.attributes;
    if (body.seo !== undefined) updateData.seo = body.seo;
    if (body.decorationMethods !== undefined) updateData.decorationMethods = body.decorationMethods;
    if (body.customFaqs !== undefined) updateData.customFaqs = body.customFaqs;

    // Use direct assignment instead of $set to avoid casting issues
    const product = await Product.findById(productId);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Update each field individually
    Object.keys(updateData).forEach(key => {
      (product as any)[key] = updateData[key];
    });

    // Save without validation to avoid schema issues
    await product.save({ validateBeforeSave: false });
    // .populate('categories', 'name slug');

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error: any) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product', message: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete a product by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    // Make sure we're connected to the database
    await connectToDatabase();

    const { productId } = await params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: 'Invalid product ID format' },
        { status: 400 }
      );
    }

    // Make sure mongoose is connected before executing the query
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database connection not ready');
    }

    const product = await Product.findByIdAndDelete(productId);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Product deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product', message: error.message },
      { status: 500 }
    );
  }
}