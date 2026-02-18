import { NextRequest, NextResponse } from 'next/server';
import FAQ from '@/models/FAQ';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectToDatabase();
        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
        }

        const faq = await FAQ.findById(id);
        if (!faq) {
            return NextResponse.json({ error: 'FAQ not found' }, { status: 404 });
        }

        return NextResponse.json(faq);
    } catch (error: any) {
        console.error('Error fetching FAQ:', error);
        return NextResponse.json(
            { error: 'Failed to fetch FAQ', details: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await connectToDatabase();
        const { id } = await params;
        const body = await req.json();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
        }

        const updatedFAQ = await FAQ.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!updatedFAQ) {
            return NextResponse.json({ error: 'FAQ not found' }, { status: 404 });
        }

        return NextResponse.json(updatedFAQ);
    } catch (error: any) {
        console.error('Error updating FAQ:', error);
        return NextResponse.json(
            { error: 'Failed to update FAQ', details: error.message },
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

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
        }

        const deletedFAQ = await FAQ.findByIdAndDelete(id);
        if (!deletedFAQ) {
            return NextResponse.json({ error: 'FAQ not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'FAQ deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting FAQ:', error);
        return NextResponse.json(
            { error: 'Failed to delete FAQ', details: error.message },
            { status: 500 }
        );
    }
}

