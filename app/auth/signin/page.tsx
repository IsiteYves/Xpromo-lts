"use client";

import { useState, useEffect } from "react";
import { signIn, getSession, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function SignIn() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (status === "loading") return;

        if (session?.user) {
            if (session.user.role === "admin") {
                router.replace("/admin");
            } else {
                router.replace("/");
            }
        }
    }, [session, status, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            console.log("🔐 Attempting sign in for:", email);

            // Sign in without redirect first to check result
            const result = await signIn("credentials", {
                redirect: false,
                email,
                password,
            });

            if (result?.error) {
                console.error("❌ Sign in error:", result.error);
                setError(result.error);
                setLoading(false);
                return;
            }

            if (!result?.ok) {
                console.error("❌ Sign in failed - result not ok");
                setError("Sign in failed. Please try again.");
                setLoading(false);
                return;
            }

            // Wait for cookie to be set (critical for reverse proxy setups)
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Try to get session with retries
            let session = null;
            let attempts = 0;
            const maxAttempts = 10;

            while (!session && attempts < maxAttempts) {
                try {
                    session = await getSession();
                    if (session) {
                        console.log("✅ Session obtained:", {
                            email: session.user?.email,
                            role: session.user?.role
                        });
                        break;
                    }
                } catch (err) {
                    console.error("⚠️ Error getting session (attempt", attempts + 1, "):", err);
                }
                await new Promise(resolve => setTimeout(resolve, 300));
                attempts++;
            }

            if (!session) {
                console.error("❌ Session not found after sign in - cookies may not be set");
                setError("Session not created. Please check your browser cookies are enabled and try again..");
                setLoading(false);
                return;
            }

            // Determine redirect URL based on role
            const redirectUrl = session?.user?.role === "admin" ? "/admin" : "/";

            // Wait longer to ensure cookie is definitely set and readable
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Use href so we can see what happens (replace wipes console)
            window.location.href = redirectUrl;
        } catch (error: any) {
            console.error("Sign in error:", error);
            // NEXT_REDIRECT errors are actually success
            if (error?.digest === "NEXT_REDIRECT") {
                return;
            }
            setError(error?.message || "An unexpected error occurred");
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-newprimary">
                        SIGN IN
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Sign in to access your account
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Welcome back</CardTitle>
                        <CardDescription>Enter your credentials to continue</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {error && (
                            <Alert variant="destructive" className="mb-6">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    {error}
                                </AlertDescription>
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="email@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    <Link
                                        href="/auth/forgot-password"
                                        className="text-xs text-newprimary hover:underline"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={loading}
                            >
                                {loading ? "Signing in..." : "Sign in"}
                            </Button>
                        </form>

                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <Separator className="w-full" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-white px-2 text-gray-500">Or continue with</span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <Button
                                    variant="outline"
                                    type="button"
                                    className="w-full"
                                    onClick={async () => {
                                        await signIn("google", { callbackUrl: "/" });
                                    }}
                                >
                                    <svg
                                        className="mr-2 h-4 w-4"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 488 512"
                                    >
                                        <path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z" />
                                    </svg>
                                    Google
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <p className="text-center text-sm text-gray-600 w-full">
                            Don&apos;t have an account?{" "}
                            <Link
                                href="/auth/signup"
                                className="font-medium text-newprimary hover:text-opacity-80"
                            >
                                Sign up
                            </Link>
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}