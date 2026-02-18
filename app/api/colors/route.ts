import { NextRequest, NextResponse } from 'next/server';
import Color from '@/models/Color';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const isActive = searchParams.get('isActive');

    const query: any = {};
    if (isActive !== null) {
      query.isActive = isActive === 'true';
    }

    const colors = await Color.find(query)
      .sort({ name: 1 });

    return NextResponse.json(colors);
  } catch (error: any) {
    console.error('Error fetching colors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch colors', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();

    const existingColor = await Color.findOne({
      $or: [
        { name: body.name },
        { hexCode: body.hexCode }
      ]
    });
    if (existingColor) {
      return NextResponse.json(
        { error: 'A color with this name or hex code already exists' },
        { status: 400 }
      );
    }

    const newColor = new Color(body);
    const savedColor = await newColor.save();

    return NextResponse.json(savedColor, { status: 201 });
  } catch (error: any) {
    console.error('Error creating color:', error);
    return NextResponse.json(
      { error: 'Failed to create color', details: error.message },
      { status: 500 }
    );
  }
}
