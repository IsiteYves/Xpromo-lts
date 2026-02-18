import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../options";

export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        console.log("🔐 Server-side session check:", {
            hasSession: !!session,
            user: session?.user,
            role: session?.user?.role,
            cookies: req.cookies.getAll().map(c => ({ name: c.name, hasValue: !!c.value }))
        });

        if (!session) {
            return NextResponse.json({
                authenticated: false,
                error: "No session found",
                cookies: req.cookies.getAll().map(c => c.name)
            }, { status: 401 });
        }

        return NextResponse.json({
            authenticated: true,
            user: {
                id: session.user?.id,
                email: session.user?.email,
                name: session.user?.name,
                role: session.user?.role,
            },
            session: session
        });
    } catch (error: any) {
        console.error("❌ Session check error:", error);
        return NextResponse.json({
            authenticated: false,
            error: error.message
        }, { status: 500 });
    }
}

