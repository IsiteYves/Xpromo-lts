import { NextRequest, NextResponse } from 'next/server';
import FAQ from '@/models/FAQ';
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

        const faqs = await FAQ.find(query)
            .sort({ createdAt: -1 });

        return NextResponse.json(faqs);
    } catch (error: any) {
        console.error('Error fetching FAQs:', error);
        return NextResponse.json(
            { error: 'Failed to fetch FAQs', details: error.message },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();

        const body = await req.json();

        const newFAQ = new FAQ(body);
        const savedFAQ = await newFAQ.save();

        return NextResponse.json(savedFAQ, { status: 201 });
    } catch (error: any) {
        console.error('Error creating FAQ:', error);
        return NextResponse.json(
            { error: 'Failed to create FAQ', details: error.message },
            { status: 500 }
        );
    }
}

