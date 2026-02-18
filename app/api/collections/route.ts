import { NextRequest, NextResponse } from 'next/server';
import Category from '@/models/Category';
import { connectToDatabase } from '@/lib/mongodb';

// GET all top-level (parent) categories
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    // Find categories where parentCategory is null or does not exist
    const topLevelCategories = await Category.find({
      parentCategory: { $exists: false },
      isActive: true
    })
    .sort({ displayOrder: 1, name: 1 })
    .select('name slug image'); // Select only the fields we need

    return NextResponse.json(topLevelCategories);
  } catch (error: any) {
    console.error('Error fetching collections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections', details: error.message },
      { status: 500 }
    );
  }
}