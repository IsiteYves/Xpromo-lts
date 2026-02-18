import { NextRequest, NextResponse } from 'next/server';
import { uploadToCloudinary } from '@/lib/cloudinary-actions';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { file } = body;
        if (!file) {
            return NextResponse.json({ error: 'File data is required' }, { status: 400 });
        }
        const result = await uploadToCloudinary(file, 'xpromo/competitor-quotes', 'auto');
        if (!result.success) {
            return NextResponse.json({ error: 'Failed to upload file', details: result.error }, { status: 500 });
        }
        return NextResponse.json({ url: result.url, publicId: result.publicId });
    } catch (error: any) {
        return NextResponse.json({ error: 'Failed to upload file', message: error.message }, { status: 500 });
    }
}

