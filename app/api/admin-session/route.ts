import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import User from '@/models/User';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET!);
    
    await connectToDatabase();
    
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      return NextResponse.json(
        { error: 'No admin user found' },
        { status: 404 }
      );
    }

    const now = Math.floor(Date.now() / 1000);
    
    const sessionToken = await new SignJWT({
      id: adminUser._id.toString(),
      role: 'admin',
      name: adminUser.name,
      email: adminUser.email,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(now)
      .setExpirationTime(now + (30 * 24 * 60 * 60))
      .sign(secret);

    const response = NextResponse.json({
      success: true,
      token: sessionToken,
      cookieName: 'next-auth.session-token',
      adminEmail: adminUser.email,
      instructions: {
        method1: 'Browser DevTools',
        steps: [
          '1. Open DevTools (F12)',
          '2. Go to Application tab → Cookies → https://xpromo.com.au',
          '3. Add new cookie:',
          '   Name: next-auth.session-token',
          '   Value: (paste token below)',
          '   Domain: xpromo.com.au',
          '   Path: /',
          '   Secure: ✓',
          '   HttpOnly: ✓',
          '   SameSite: Lax',
        ],
        method2: 'Browser Console',
        consoleCommand: `document.cookie = "next-auth.session-token=${sessionToken}; path=/; domain=.xpromo.com.au; max-age=${30 * 24 * 60 * 60}; secure; samesite=lax"; location.reload();`
      }
    });

    response.cookies.set('next-auth.session-token', sessionToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Error generating admin session:', error);
    return NextResponse.json(
      { error: 'Failed to generate session', message: error.message },
      { status: 500 }
    );
  }
}

