import { NextRequest, NextResponse } from 'next/server';
import Product from '@/models/Product';
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';
import Category, { ICategory } from '@/models/Category';
import Brand from '@/models/Brand'; // Import Brand model to ensure it's registered


// GET - Fetch all products
export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now();
    await connectToDatabase();

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || '-isPopular';
    let category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const tag = searchParams.get('tag');
    const featured = searchParams.get('featured') === 'true' ? true : undefined;
    const scope = searchParams.get('scope'); // Add scope parameter for search filtering
    const budgetCategory = searchParams.get('budgetCategory'); // Add budget category parameter
    const admin = searchParams.get('admin') === 'true'; // Check if this is an admin request
    const status = searchParams.get('status'); // Status filter for admin
    const icons = searchParams.get('icons');
    const decorations = searchParams.get('decorations');
    const brands = searchParams.get('brands');
    const priceMin = searchParams.get('priceMin');
    const priceMax = searchParams.get('priceMax');
    const color = searchParams.get('color');

    // Build query - only filter by isActive for non-admin requests
    const query: any = admin ? {} : { isActive: true };
    const iconFilters = icons ? icons.split(',').map(id => id.trim()).filter(Boolean) : [];
    const decorationFilters = decorations ? decorations.split(',').map(name => name.trim()).filter(Boolean) : [];
    const brandSlugs = brands ? brands.split(',').map(slug => slug.trim()).filter(Boolean) : [];
    const minPrice = priceMin ? parseFloat(priceMin) : undefined;
    const maxPrice = priceMax ? parseFloat(priceMax) : undefined;

    // Normalize hex color for comparison - handle various formats
    const normalizeHex = (hex: string) => {
      if (!hex) return '';
      // Remove # if present and convert to lowercase
      return hex.replace(/^#/, '').toLowerCase().trim();
    };
    const selectedColorHex = color ? normalizeHex(color) : null;

    if (iconFilters.length > 0) {
      query.icons = { $in: iconFilters };
    }

    if (decorationFilters.length > 0) {
      query['decorationMethods.name'] = { $in: decorationFilters };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && !isNaN(minPrice)) {
        query.price.$gte = minPrice;
      }
      if (maxPrice !== undefined && !isNaN(maxPrice)) {
        query.price.$lte = maxPrice;
      }
      if (Object.keys(query.price).length === 0) {
        delete query.price;
      }
    }

    if (brandSlugs.length > 0) {
      const brandDocs = await Brand.find({ slug: { $in: brandSlugs } }).select('_id');
      const brandIds = brandDocs.map(doc => doc._id);
      query.brand = { $in: brandIds };
    }

    // Apply color filter - match hex code with or without # (case insensitive)
    if (selectedColorHex) {
      // Create all possible variations of the hex code
      const hexVariations = [
        `#${selectedColorHex}`,
        selectedColorHex,
        `#${selectedColorHex.toUpperCase()}`,
        selectedColorHex.toUpperCase()
      ];

      // Use $in for exact matches with all variations
      query['colors.hexCode'] = {
        $in: hexVariations
      };
    }

    // 
    const generateSlug = (name: string) => {
      return name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    };
    // if (category) {
    //   category = generateSlug(decodeURIComponent(category));
    //   const findCategory = await Category.findOne({ slug: { $regex: category, $options: 'i' } });
    //   query.categories = (findCategory._id);
    // }

    if (category) {
      category = generateSlug(decodeURIComponent(category));
      const findCategory = await Category.findOne({ slug: category });

      if (!findCategory) {
        return NextResponse.json(
          { error: "Category not found" },
          { status: 404 }
        );
      }

      // Get all subcategories (descendants) of this category
      const subcategories = await findCategory.getAllSubcategories();
      const subcategoryIds = subcategories.map((cat: ICategory) => cat._id);

      // Include products from the current category AND all its subcategories
      query.categories = {
        $in: [findCategory._id, ...subcategoryIds]
      };

      // If subcategory slug is provided, further filter to that subcategory and all its descendants
      if (subcategory) {
        const findSubcategory = await Category.findOne({ slug: subcategory });
        if (findSubcategory) {
          // Get all sub-subcategories (descendants) of this subcategory
          const subSubcategories = await findSubcategory.getAllSubcategories();
          const subSubcategoryIds = subSubcategories.map((cat: ICategory) => cat._id);

          // Include products from the subcategory AND all its descendants (sub-subcategories)
          query.categories = {
            $in: [findSubcategory._id, ...subSubcategoryIds]
          };
        }
      }

      // Apply budget category filtering inside category branch
      if (budgetCategory) {
        query.budgetCategory = budgetCategory;
      }

      // Apply scope filtering (factory, local, or all) inside category branch
      if (scope === 'factory') {
        query.factoryDirect = true;
      } else if (scope === 'local') {
        query.factoryDirect = false;
      }
      // If scope is 'all' or not provided, don't add factoryDirect filter

      // Apply color filter inside category branch (if not already applied)
      if (selectedColorHex && !query['colors.hexCode']) {
        const hexVariations = [
          `#${selectedColorHex}`,
          selectedColorHex,
          `#${selectedColorHex.toUpperCase()}`,
          selectedColorHex.toUpperCase()
        ];
        query['colors.hexCode'] = {
          $in: hexVariations
        };
      }

      // Apply featured filtering inside category branch
      if (featured !== undefined) {
        query.isFeatured = featured;
      }

      const total = await Product.countDocuments(query);

      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      const sortOrder = sort.startsWith('-') ? -1 : 1;
      const finalSort: any = {};
      if (sortField === 'isPopular') {
        finalSort.isPopular = sortOrder;
      } else {
        finalSort[sortField] = sortOrder;
        // Add isPopular as secondary sort only if it's not the primary sort field
        finalSort.isPopular = -1;
      }

      const products = await Product.find(query)
        .sort(finalSort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('categories', 'name slug')
        .populate('brand', 'name slug logoUrl')
        .lean();

      const response = NextResponse.json({
        category: {
          name: findCategory.name,
          description: findCategory.description,
          slug: findCategory.slug,
          bottomHeading: findCategory.bottomHeading,
          bottomDescription: findCategory.bottomDescription,
        },
        products,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        }
      });

      response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

      return response;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
    if (tag) query.tags = tag;
    if (featured !== undefined) query.isFeatured = featured;

    // Apply status filtering for admin requests
    if (admin && status) {
      if (status === 'active') {
        query.isActive = true;
      } else if (status === 'inactive') {
        query.isActive = false;
      } else if (status === 'featured') {
        query.isFeatured = true;
      }
    }

    // Apply budget category filtering
    if (budgetCategory) {
      query.budgetCategory = budgetCategory;
    }

    // Apply scope filtering (factory, local, or all)
    if (scope === 'factory') {
      query.factoryDirect = true;
    } else if (scope === 'local') {
      query.factoryDirect = false;
    }
    // If scope is 'all' or not provided, don't add factoryDirect filter

    // Execute query
    const skip = (page - 1) * limit;
    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortOrder = sort.startsWith('-') ? -1 : 1;
    const finalSort: any = {};

    // Only sort by the selected field, not by isPopular as secondary
    if (sortField === 'isPopular') {
      finalSort.isPopular = sortOrder;
    } else {
      finalSort[sortField] = sortOrder;
      // Add isPopular as secondary sort only if it's not the primary sort field
      finalSort.isPopular = -1;
    }

    // Optimize query with lean() for better performance and select only needed fields
    const products = await Product.find(query)
      .sort(finalSort)
      .skip(skip)
      .limit(limit)
      .populate('categories', 'name slug')
      .populate('brand', 'name slug logoUrl')
      .lean();

    const total = await Product.countDocuments(query);

    const response = NextResponse.json({
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      }
    });

    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

    return response;
  } catch (error: any) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products', message: error.message },
      { status: 500 }
    );
  }
}

// POST - Create a new product
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();

    // Generate slug from name
    if (!body.slug && body.name) {
      body.slug = slugify(body.name, { lower: true, strict: true });
    }
    if (!body.sku) {
      // Function to generate SKU
      function generateSKU(name: string): string {
        // Take first 3 characters of name (uppercase), add current timestamp
        const prefix = name.substring(0, 3).toUpperCase();
        const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
        return `${prefix}-${timestamp}`;
      }
      body.sku = generateSKU(body.name);
    }
    // Check if slug already exists
    const existingProduct = await Product.findOne({ slug: body.slug });
    if (existingProduct) {
      return NextResponse.json(
        { error: 'A product with this slug already exists' },
        { status: 400 }
      );
    }

    // Before creating new product:
    body.showMOQ = typeof body.showMOQ === "boolean" ? body.showMOQ : false;
    body.moqMin = typeof body.moqMin === "number" ? body.moqMin : 100;
    body.moqMax = typeof body.moqMax === "number" ? body.moqMax : 1000;
    body.specifications = typeof body.specifications === "string" ? body.specifications : "";
    body.shippingInformation = typeof body.shippingInformation === "string" ? body.shippingInformation : "";

    // ADD BRAND, ICONS, COLORS, PRICE TIERS, AND PRICING TO THE NEW PRODUCT OBJECT
    const productData = {
      ...body,
      // You can add any default or transformations here if needed
      brand: body.brand && body.brand !== "" ? body.brand : undefined,
      icons: body.icons || [], // CORRECTED: Now stores array of strings
      colors: body.colors || [], // ADD THIS
      priceTiers: body.priceTiers || [],             // ADD THIS
      rushPrice: body.rushPrice || undefined,       // ADD THIS
      decorationPrice: body.decorationPrice || undefined, // ADD THIS
      attributes: body.attributes || [], // ADD THIS
      seo: body.seo || {}, // ADD THIS
      decorationMethods: body.decorationMethods || [], // ADD THIS
    };

    // Create new product
    const product = new Product(productData);
    await product.save();

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product', message: error.message },
      { status: 500 }
    );
  }
}
