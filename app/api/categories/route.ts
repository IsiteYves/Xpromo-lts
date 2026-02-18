import { NextRequest, NextResponse } from 'next/server';

import Category from '@/models/Category';
import { connectToDatabase } from '@/lib/mongodb';

// GET all categories
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    // Parse query parameters
    const { searchParams } = new URL(req.url);
    const query: any = {};

    // Optional filters
    if (searchParams.has('isActive')) {
      query.isActive = searchParams.get('isActive') === 'true';
    }

    if (searchParams.has('isFeatured')) {
      query.isFeatured = searchParams.get('isFeatured') === 'true';
    }

    if (searchParams.has('parentCategory')) {
      const parentId = searchParams.get('parentCategory');
      if (parentId === 'null') {
        query.$or = [
          { parentCategory: null },
          { parentCategory: { $exists: false } }
        ];
      } else {
        query.parentCategory = parentId;
      }
    }

    // Search functionality
    if (searchParams.has('search')) {
      const searchTerm = searchParams.get('search');
      query.$or = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } }
      ];
    }

    const skipCounts = searchParams.get('skipCounts') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const total = await Category.countDocuments(query);

    if (skipCounts) {
      const categories = await Category.find(query)
        .populate('parentCategory', 'name slug', 'Category')
        .select('name slug description bottomHeading bottomDescription parentCategory image isActive isFeatured displayOrder routePath seo createdAt updatedAt')
        .sort({ displayOrder: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean();

      return NextResponse.json({
        categories: categories.map(cat => ({
          ...cat,
          productCount: 0,
          hasChildren: false
        })),
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    }

    const categories = await Category.find(query)
      .populate('parentCategory', 'name slug', 'Category')
      .select('name slug description bottomHeading bottomDescription parentCategory image isActive isFeatured displayOrder routePath seo createdAt updatedAt')
      .sort({ displayOrder: 1, name: 1 })
      .skip(skip)
      .limit(limit);

    const hasChildrenPromises = categories.map(cat =>
      Category.exists({ parentCategory: cat._id }).then(exists => ({ id: cat._id, hasChildren: !!exists }))
    );

    const hasChildrenResults = await Promise.all(hasChildrenPromises);
    const hasChildrenMap = new Map(hasChildrenResults.map(r => [r.id.toString(), r.hasChildren]));

    const categoriesWithCounts = await Promise.all(
      categories.map(async (category) => {
        const productCount = skipCounts ? 0 : await category.getProductCount();
        const hasChildren = hasChildrenMap.get(category._id.toString()) || false;

        return {
          ...category.toObject(),
          productCount,
          hasChildren
        };
      })
    );

    return NextResponse.json({
      categories: categoriesWithCounts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories', details: error.message },
      { status: 500 }
    );
  }
}

// POST create a new category
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();

    // Handle slug generation if not provided
    if (!body.slug && body.name) {
      body.slug = body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    }

    // Check for duplicate slug
    const existingCategory = await Category.findOne({ slug: body.slug });
    if (existingCategory) {
      return NextResponse.json(
        { error: 'A category with this slug already exists' },
        { status: 400 }
      );
    }

    // Ensure routePath is included with a default if not provided
    if (!body.routePath) {
      body.routePath = 'main';
    }

    const newCategory = new Category(body);
    const savedCategory = await newCategory.save();

    return NextResponse.json(savedCategory, { status: 201 });
  } catch (error: any) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category', details: error.message },
      { status: 500 }
    );
  }
}