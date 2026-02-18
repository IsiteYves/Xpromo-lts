import { NextRequest, NextResponse } from 'next/server';
import DecorationMethod from '@/models/DecorationMethod';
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

        const method = await DecorationMethod.findById(id);
        if (!method) {
            return NextResponse.json({ error: 'Decoration method not found' }, { status: 404 });
        }

        return NextResponse.json(method);
    } catch (error: any) {
        console.error('Error fetching decoration method:', error);
        return NextResponse.json(
            { error: 'Failed to fetch decoration method', details: error.message },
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

        if (body.name) {
            const existingMethod = await DecorationMethod.findOne({
                name: body.name,
                _id: { $ne: id }
            });
            if (existingMethod) {
                return NextResponse.json(
                    { error: 'A decoration method with this name already exists' },
                    { status: 400 }
                );
            }
        }

        const updatedMethod = await DecorationMethod.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!updatedMethod) {
            return NextResponse.json({ error: 'Decoration method not found' }, { status: 404 });
        }

        return NextResponse.json(updatedMethod);
    } catch (error: any) {
        console.error('Error updating decoration method:', error);
        return NextResponse.json(
            { error: 'Failed to update decoration method', details: error.message },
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

        const deletedMethod = await DecorationMethod.findByIdAndDelete(id);
        if (!deletedMethod) {
            return NextResponse.json({ error: 'Decoration method not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Decoration method deleted successfully' });
    } catch (error: any) {
        console.error('Error deleting decoration method:', error);
        return NextResponse.json(
            { error: 'Failed to delete decoration method', details: error.message },
            { status: 500 }
        );
    }
}

