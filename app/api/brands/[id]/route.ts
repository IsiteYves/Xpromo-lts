import { NextRequest, NextResponse } from 'next/server';
import Brand from '@/models/Brand';
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';

// Route segment config
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// GET a single brand by ID
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectToDatabase();
        const { id } = await params;
        const brand = await Brand.findById(id);

        if (!brand) {
            return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
        }

        return NextResponse.json(brand);
    } catch (error: any) {
        console.error('Error fetching brand:', error);
        return NextResponse.json(
            { error: 'Failed to fetch brand', details: error.message },
            { status: 500 }
        );
    }
}

// PATCH update a brand
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectToDatabase();
        const { id } = await params;
        const { name, logoUrl } = await req.json();

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        const slug = slugify(name, { lower: true, strict: true });
        const updatedBrand = await Brand.findByIdAndUpdate(
            id,
            { name, slug, logoUrl },
            { new: true, runValidators: true }
        );

        if (!updatedBrand) {
            return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
        }

        return NextResponse.json(updatedBrand);
    } catch (error: any) {
        console.error('Error updating brand:', error);
        return NextResponse.json(
            { error: 'Failed to update brand', details: error.message },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectToDatabase();
        const { id } = await params;

        const brand = await Brand.findById(id);
        if (!brand) {
            return NextResponse.json({ error: 'Brand not found' }, { status: 404 });
        }

        await Brand.findByIdAndDelete(id);
        return NextResponse.json({ success: true, message: 'Brand deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting brand:', error);
        return NextResponse.json(
            { error: 'Failed to delete brand', details: error.message },
            { status: 500 }
        );
    }
}

