import { SignJWT, importPKCS8 } from "jose";
import type { NextAuthConfig } from "next-auth";

import { env } from "~/env";
import { ConvexAdapter } from "~/server/auth/ConvexAdapter";

declare module "next-auth" {
	interface Session {
		convexToken: string;
	}
}

const CONVEX_SITE_URL = env.NEXT_PUBLIC_CONVEX_URL?.replace(/.cloud$/, ".site");

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
	adapter: ConvexAdapter,
	providers: [],
	session: { strategy: "jwt" },
	callbacks: {
		async signIn({ user, account }) {
			// Always allow admins from database
			if (user.role === "admin") {
				return true;
			}

			// For judge credentials login
			if (account?.provider === "judge-code") {
				if (user.role === "judge") {
					const now = Date.now();
					// Use a safe check for expiresAt
					const expiresAt = user.expiresAt as number | undefined;
					if (!expiresAt || expiresAt >= now) {
						return true;
					}
				}
				return false;
			}

			// For judge email login
			if (user.role === "judge") {
				const now = Date.now();
				const expiresAt = user.expiresAt as number | undefined;
				if (!expiresAt || expiresAt >= now) {
					return true;
				}
				return false;
			}

			// Fallback for email-admin or new users (handled by ConvexAdapter)
			// If we want to be strict, only allow if they already have a role
			return !!user.role;
		},

		async jwt({ token, user }) {
			if (user) {
				token.id = user.id;
				token.role = user.role;
				token.active = user.active;
				token.expiresAt = user.expiresAt;
				token.competitionId = user.competitionId;
			}
			return token;
		},
		async jwt({ token, user }) {
			if (user) {
				// On sign in, copy user properties to the token
				token.role = user.role;
				token.active = user.active;
				token.expiresAt = user.expiresAt;
			}
			return token;
		},

		// Attach a JWT
		// for authenticating with Convex
		async session({ session, token }) {
			if (token) {
				session.user.id = token.id as string;
				session.user.role = token.role as "admin" | "judge";
				session.user.active = token.active as boolean;
				session.user.expiresAt = token.expiresAt as number;
				session.user.competitionId = token.competitionId as string;
			}

			const privateKey = await importPKCS8(
				// biome-ignore lint/style/noNonNullAssertion: We know this is defined
				env
					.CONVEX_AUTH_PRIVATE_KEY!.replace(/^"|"$/g, "")
					.replace(/\\n/g, "\n"),
				"RS256",
			);
			const convexToken = await new SignJWT({
				// These fields will be available on `ctx.auth.getUserIdentity()`
				// in Convex functions:
				sub: session.user.id,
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
