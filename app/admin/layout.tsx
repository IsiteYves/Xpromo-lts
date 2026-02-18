"use client";

import React, { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Settings,
  LogOut,
  Tags,
  BarChart3,
  FileText,
  Image,
  Building,
  Newspaper,
  Palette,
  HelpCircle,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSession, signOut } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const { data: session, status } = useSession();
  const router = useRouter();
  const [serverSession, setServerSession] = useState<any>(null);
  const [isChecking, setIsChecking] = useState(true);

  // ALWAYS check server-side session (more reliable)
  useEffect(() => {
    const checkServerSession = async () => {
      try {
        const response = await fetch('/api/auth/session-check', {
          method: 'GET',
          credentials: 'include', // CRITICAL: Include cookies
          headers: {
            'Content-Type': 'application/json',
          }
        });

        const data = await response.json();

        if (data.authenticated && data.user?.role === "admin") {
          setServerSession(data.user);
          setIsChecking(false);
        } else {
          setIsChecking(false);
        }
      } catch (error: any) {
        console.error("   Error details:", error.message, error.stack);
        setIsChecking(false);
      }
    };

    // Always check server-side session first (more reliable than client-side)
    checkServerSession();
  }, []); // Run once on mount

  // Debug logging
  useEffect(() => {
    console.log("🔐 Admin Layout - Session Status:", {
      clientStatus: status,
      hasClientSession: !!session,
      hasServerSession: !!serverSession,
      clientUser: session?.user,
      serverUser: serverSession,
      cookie: typeof document !== 'undefined' ? document.cookie.includes('next-auth.session-token') : 'N/A'
    });
  }, [session, status, serverSession]);

  // Use server session as primary (more reliable), fallback to client session
  const effectiveSession = (serverSession ? { user: serverSession } : null) || session;
  const effectiveRole = serverSession?.role || session?.user?.role;

  // Protect admin routes
  useEffect(() => {
    if (isChecking) {
      return;
    }

    // Redirect to signin if user is not authenticated or not an admin
    if (!effectiveSession || !effectiveSession.user || effectiveRole !== "admin") {
      router.push("/auth/signin");
    }
  }, [effectiveSession, effectiveRole, isChecking, router, session, serverSession]);

  // Show loading state while checking authentication
  if (isChecking || status === "loading" || (!effectiveSession && !serverSession)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Loading...</h2>
          <p>Please wait while we check your credentials.</p>
        </div>
      </div>
    );
  }

  // Final check - redirect if not admin
  if (!effectiveSession || !effectiveSession.user || effectiveRole !== "admin") {
    return null; // Will redirect in useEffect
  }

  return (
    <div className={cn("min-h-screen bg-gray-100 antialiased", inter.className)}>
      <div className="flex h-screen overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-auto p-3 sm:p-4 md:p-6 md:ml-0">
          {children}
        </main>
      </div>
    </div>
  );
}

function AdminSidebar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const routes = [
    // {
    //   title: "Dashboard",
    //   href: "/admin",
    //   icon: <LayoutDashboard className="h-5 w-5" />,
    // },
    {
      title: "Products",
      href: "/admin",
      icon: <ShoppingBag className="h-5 w-5" />,
    },
    {
      title: "Categories",
      href: "/admin/categories",
      icon: <Tags className="h-5 w-5" />,
    },
    {
      title: "Colors",
      href: "/admin/colors",
      icon: <Palette className="h-5 w-5" />,
    },
    {
      title: "Brands",
      href: "/admin/brands",
      icon: <Building className="h-5 w-5" />,
    },
    {
      title: "Decoration Methods",
      href: "/admin/decoration-methods",
      icon: <Image className="h-5 w-5" />,
    },
    {
      title: "Price Brackets",
      href: "/admin/price-brackets",
      icon: <BarChart3 className="h-5 w-5" />,
    },
    // {
    //   title: "Orders",
    //   href: "/admin/orders",
    //   icon: <Package className="h-5 w-5" />,
    // },
    {
      title: "Custom Orders",
      href: "/admin/projects",
      icon: <Package className="h-5 w-5" />,
    },
    {
      title: "Users",
      href: "/admin/users",
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "FAQ Templates",
      href: "/admin/faq-templates",
      icon: <HelpCircle className="h-5 w-5" />,
    },
    {
      title: "Blogs",
      href: "/admin/blog",
      icon: <Newspaper className="h-5 w-5" />,
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  return (
    <>
      <div className="hidden md:flex md:w-64 md:flex-col md:inset-y-0">
        <div className="flex flex-col flex-grow border-r border-gray-200 bg-white pt-5 overflow-y-auto">
          <div className="px-4 pb-2 flex items-center justify-center">
            <Link href="/admin" className="flex items-center space-x-2">
              <span className="font-bold text-2xl text-newprimary">XPromo</span>
              <span className="bg-newprimary text-white px-2 py-1 text-xs rounded-md">Admin</span>
            </Link>
          </div>
          <Separator className="my-4" />
          <ScrollArea className="flex-grow px-3">
            <nav className="flex-1 space-y-1 pt-1">
              {routes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className={cn(
                    "flex items-center p-3 rounded-lg text-sm font-medium transition-colors",
                    pathname === route.href
                      ? "bg-newprimary text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  {route.icon}
                  <span className="ml-3">{route.title}</span>
                </Link>
              ))}
            </nav>
          </ScrollArea>
          <div className="px-3 pb-5 pt-2">
            <Separator className="my-4" />
            <Button
              variant="outline"
              className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-5 w-5 mr-2" />
              Log Out
            </Button>
          </div>
        </div>
      </div>

      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-3">
          <Link href="/admin" className="flex items-center space-x-2" onClick={() => setIsMobileMenuOpen(false)}>
            <span className="font-bold text-lg text-newprimary">XPromo</span>
            <span className="bg-newprimary text-white px-2 py-0.5 text-xs rounded-md">Admin</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="fixed left-0 top-14 bottom-0 w-64 bg-white shadow-lg overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col h-full">
              <ScrollArea className="flex-grow px-3 pt-4">
                <nav className="flex-1 space-y-1">
                  {routes.map((route) => (
                    <Link
                      key={route.href}
                      href={route.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center p-3 rounded-lg text-sm font-medium transition-colors",
                        pathname === route.href
                          ? "bg-newprimary text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      {route.icon}
                      <span className="ml-3">{route.title}</span>
                    </Link>
                  ))}
                </nav>
              </ScrollArea>
              <div className="px-3 pb-5 pt-2 border-t border-gray-200 mt-auto">
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                >
                  <LogOut className="h-5 w-5 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="md:hidden h-14"></div>
    </>
  );
}