import { type DefaultSession, type NextAuthConfig } from "next-auth";
import { SignJWT, importPKCS8 } from "jose";
import {ConvexAdapter}  from "~/server/auth/ConvexAdapter"; 
import Resend from "next-auth/providers/resend";
import { env } from "~/env";


declare module "next-auth" {
  interface Session {
    convexToken: string;
  }
}

const CONVEX_SITE_URL = env.NEXT_PUBLIC_CONVEX_URL!.replace(
  /.cloud$/,
  ".site",
);

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
  providers: [
    Resend({
      name: "email",
      from: "My App <onboarding@resend.dev>",
    }),
  ],
  adapter: ConvexAdapter,
  callbacks: {
    // Attach a JWT for authenticating with Convex
    async session({ session }) {
      const privateKey = await importPKCS8(
        env.CONVEX_AUTH_PRIVATE_KEY!,
        "RS256",
      );
      const convexToken = await new SignJWT({
        // These fields will be available on `ctx.auth.getUserIdentity()`
        // in Convex functions:
        sub: session.userId,
      })
        .setProtectedHeader({ alg: "RS256" })
        .setIssuedAt()
        .setIssuer(CONVEX_SITE_URL)
        .setAudience("convex")
        .setExpirationTime("1h")
        .sign(privateKey);
      return { ...session, convexToken };
    },
  },
} satisfies NextAuthConfig;
