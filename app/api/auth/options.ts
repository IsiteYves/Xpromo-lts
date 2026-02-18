import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import User from "@/models/User";
import { connectToDatabase } from "@/lib/mongodb";

// Derive cookie settings from the externally reachable URL so that
// cookie security and domain match the host actually used in the browser.
const rawUrl = process.env.NEXTAUTH_URL ?? "";
// Force HTTPS in production (behind IIS reverse proxy)
const isHttps = rawUrl.startsWith("https://") || process.env.NODE_ENV === "production";
let cookieDomain: string | undefined;
try {
  const parsed = new URL(rawUrl);
  const hostname = parsed.hostname;

  // Don't set domain for localhost
  if (!hostname || hostname.includes("localhost")) {
    cookieDomain = undefined;
  } else {
    // For production domains, don't set the domain attribute
    // Setting domain for main domains (e.g., xpromo.com.au) can prevent cookies from being set
    // The browser will automatically scope cookies to the current domain
    // Only set domain if you need to share cookies across subdomains
    cookieDomain = undefined;
  }
} catch {
  cookieDomain = undefined;
}

// Debug logging for cookie settings
console.log('🔐 NextAuth Cookie Settings:', {
  NEXTAUTH_URL: rawUrl,
  isHttps,
  cookieDomain,
  NODE_ENV: process.env.NODE_ENV
});

// Force NextAuth to use NEXTAUTH_URL from environment
const nextAuthUrl = process.env.NEXTAUTH_URL || 'https://xpromo.com.au';
if (!nextAuthUrl) {
  console.warn('⚠️ NEXTAUTH_URL is not set! Authentication may not work correctly.');
}

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  // Explicitly set the base URL
  ...(nextAuthUrl ? { pages: { signIn: '/auth/signin' } } : {}),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        await connectToDatabase();

        const user = await User.findOne({ email: credentials.email });

        if (!user || !user.password) {
          throw new Error("User not found");
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          throw new Error("Invalid password");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  pages: {
    signIn: '/auth/signin',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true, // Always true in production (HTTPS) - critical for cookie persistence
        domain: undefined, // Don't set domain - let browser handle it (prevents cookie issues)
        maxAge: 30 * 24 * 60 * 60, // 30 days
      },
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true, // Always true in production
        domain: undefined,
        maxAge: 60 * 60, // 1 hour
      },
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true, // Always true in production
        domain: undefined,
        maxAge: 60 * 60, // 1 hour
      },
    },
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      const nextAuthUrl = process.env.NEXTAUTH_URL || 'https://xpromo.com.au';
      const base = nextAuthUrl.endsWith('/') ? nextAuthUrl.slice(0, -1) : nextAuthUrl;

      // Handle redirect URL
      if (url.startsWith("/")) return `${base}${url}`;
      try {
        const urlObj = new URL(url);
        if (urlObj.origin === new URL(base).origin) return url;
      } catch {
        // Invalid URL, return base
      }
      return base;
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          await connectToDatabase();

          const existingUser = await User.findOne({ email: user.email });

          if (existingUser) {
            if (!existingUser.role) {
              await User.updateOne(
                { email: user.email },
                { $set: { role: "user" } }
              );
            }

            user.role = existingUser.role || "user";
          } else {
            user.role = "user";
          }
        } catch (error) {
          console.error("Error in Google sign in callback:", error);
          return true;
        }
      }
      return true;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    async jwt({ token, user, account, profile, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "user";
      }

      if (!token.role && token.id) {
        try {
          await connectToDatabase();

          const dbUser = await User.findById(token.id);
          if (dbUser && dbUser.role) {
            token.role = dbUser.role;
          } else {
            token.role = "user";
          }
        } catch (error) {
          console.error("Error fetching user role for token:", error);
          token.role = "user";
        }
      }

      return token;
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "production",
  events: {
    createUser: async ({ user }) => {
      if (!user.role) {
        try {
          await connectToDatabase();
          await User.updateOne(
            { _id: user.id },
            { $set: { role: "user" } }
          );
        } catch (error) {
          console.error("Error setting default role for new user:", error);
        }
      }
    }
  }
};