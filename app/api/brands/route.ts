import { NextRequest, NextResponse } from 'next/server';
import Brand from '@/models/Brand';
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';

// Route segment config
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Explicitly ensure this route only exports GET and POST
// PATCH and DELETE are handled in [id]/route.ts

// GET all brands
export async function GET(req: NextRequest): Promise<NextResponse> {
  await connectToDatabase();
  const brands = await Brand.find({}).sort({ name: 1 });
  return NextResponse.json(brands);
}

// POST a new brand
export async function POST(req: NextRequest): Promise<NextResponse> {
  await connectToDatabase();
  const { name, logoUrl } = await req.json();

  if (!name || !logoUrl) {
    return NextResponse.json({ error: 'Name and Logo URL are required' }, { status: 400 });
  }

  const slug = slugify(name, { lower: true, strict: true });
  const newBrand = new Brand({ name, slug, logoUrl });
  await newBrand.save();
  return NextResponse.json(newBrand, { status: 201 });
}