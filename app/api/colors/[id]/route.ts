import { NextRequest, NextResponse } from 'next/server';
import Color from '@/models/Color';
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

    const color = await Color.findById(id);
    if (!color) {
      return NextResponse.json({ error: 'Color not found' }, { status: 404 });
    }

    return NextResponse.json(color);
  } catch (error: any) {
    console.error('Error fetching color:', error);
    return NextResponse.json(
      { error: 'Failed to fetch color', details: error.message },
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

    if (body.name || body.hexCode) {
      const existingColor = await Color.findOne({
        $or: [
          { name: body.name },
          { hexCode: body.hexCode }
        ],
        _id: { $ne: id }
      });
      if (existingColor) {
        return NextResponse.json(
          { error: 'A color with this name or hex code already exists' },
          { status: 400 }
        );
      }
    }

    const updatedColor = await Color.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updatedColor) {
      return NextResponse.json({ error: 'Color not found' }, { status: 404 });
    }

    return NextResponse.json(updatedColor);
  } catch (error: any) {
    console.error('Error updating color:', error);
    return NextResponse.json(
      { error: 'Failed to update color', details: error.message },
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

    const deletedColor = await Color.findByIdAndDelete(id);
    if (!deletedColor) {
      return NextResponse.json({ error: 'Color not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Color deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting color:', error);
    return NextResponse.json(
      { error: 'Failed to delete color', details: error.message },
      { status: 500 }
    );
  }
}
