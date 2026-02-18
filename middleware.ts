import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function handleDomainRedirect(req: NextRequest) {
  const hostname = req.headers.get("host") || "";

  if (hostname.startsWith("www.")) {
    const nonWwwHostname = hostname.replace(/^www\./, "");
    const protocol = req.nextUrl.protocol;
    const pathname = req.nextUrl.pathname;
    const search = req.nextUrl.search;
    const redirectUrl = `${protocol}//${nonWwwHostname}${pathname}${search}`;
    return NextResponse.redirect(redirectUrl, 301);
  }

  return null;
}

export default withAuth(
  function middleware(req) {
    const domainRedirect = handleDomainRedirect(req);
    if (domainRedirect) {
      return domainRedirect;
    }

    const token = (req as any).nextauth?.token;
    const isAdmin = token?.role === "admin";
    const pathname = req.nextUrl.pathname;

    if (pathname.startsWith("/admin")) {
      if (token && isAdmin) {
        return NextResponse.next();
      } else if (token && !isAdmin) {
        return NextResponse.redirect(new URL("/auth/signin", req.url));
      } else {
        return NextResponse.next();
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        // For admin routes, allow even without token (let page handle it)
        // This prevents middleware from blocking before session is read
        if (pathname.startsWith("/admin")) {
          return true; // Always allow - page will check and redirect if needed
        }

        // For other routes, allow
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!api|_next|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|eot)$).*)",
  ],
};