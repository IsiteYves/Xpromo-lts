import { NextRequest, NextResponse } from 'next/server';
import PriceBracket from '@/models/PriceBracket';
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

        const brackets = await PriceBracket.find(query)
            .sort({ quantity: 1 });

        return NextResponse.json(brackets);
    } catch (error: any) {
        console.error('Error fetching price brackets:', error);
        return NextResponse.json(
            { error: 'Failed to fetch price brackets', details: error.message },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();

        const body = await req.json();

        const existingBracket = await PriceBracket.findOne({ quantity: body.quantity });
        if (existingBracket) {
            return NextResponse.json(
                { error: 'A price bracket with this quantity already exists' },
                { status: 400 }
            );
        }

        const newBracket = new PriceBracket(body);
        const savedBracket = await newBracket.save();

        return NextResponse.json(savedBracket, { status: 201 });
    } catch (error: any) {
        console.error('Error creating price bracket:', error);
        return NextResponse.json(
            { error: 'Failed to create price bracket', details: error.message },
            { status: 500 }
        );
    }
}

