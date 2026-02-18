import { NextRequest, NextResponse } from 'next/server';
import PriceBracket from '@/models/PriceBracket';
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

        const bracket = await PriceBracket.findById(id);
        if (!bracket) {
            return NextResponse.json({ error: 'Price bracket not found' }, { status: 404 });
        }

        return NextResponse.json(bracket);
    } catch (error: any) {
        console.error('Error fetching price bracket:', error);
        return NextResponse.json(
            { error: 'Failed to fetch price bracket', details: error.message },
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

        if (body.quantity) {
            const existingBracket = await PriceBracket.findOne({
                quantity: body.quantity,
                _id: { $ne: id }
            });
            if (existingBracket) {
                return NextResponse.json(
                    { error: 'A price bracket with this quantity already exists' },
                    { status: 400 }
                );
            }
        }

        const updatedBracket = await PriceBracket.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!updatedBracket) {
            return NextResponse.json({ error: 'Price bracket not found' }, { status: 404 });
        }

        return NextResponse.json(updatedBracket);
    } catch (error: any) {
        console.error('Error updating price bracket:', error);
        return NextResponse.json(
            { error: 'Failed to update price bracket', details: error.message },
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

        const deletedBracket = await PriceBracket.findByIdAndDelete(id);
        if (!deletedBracket) {
            return NextResponse.json({ error: 'Price bracket not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Price bracket deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting price bracket:', error);
        return NextResponse.json(
            { error: 'Failed to delete price bracket', details: error.message },
            { status: 500 }
        );
    }
}

