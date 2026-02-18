import { NextRequest, NextResponse } from 'next/server';
import DecorationMethod from '@/models/DecorationMethod';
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

        const methods = await DecorationMethod.find(query)
            .sort({ name: 1 });

        return NextResponse.json(methods);
    } catch (error: any) {
        console.error('Error fetching decoration methods:', error);
        return NextResponse.json(
            { error: 'Failed to fetch decoration methods', details: error.message },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();

        const body = await req.json();

        const existingMethod = await DecorationMethod.findOne({ name: body.name });
        if (existingMethod) {
            return NextResponse.json(
                { error: 'A decoration method with this name already exists' },
                { status: 400 }
            );
        }

        const newMethod = new DecorationMethod(body);
        const savedMethod = await newMethod.save();

        return NextResponse.json(savedMethod, { status: 201 });
    } catch (error: any) {
        console.error('Error creating decoration method:', error);
        return NextResponse.json(
            { error: 'Failed to create decoration method', details: error.message },
            { status: 500 }
        );
    }
}

