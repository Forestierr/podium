import { SignJWT, importPKCS8 } from "jose";
import type { NextAuthConfig } from "next-auth";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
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
			console.log("SignIn callback:", {
				userRole: user.role,
				provider: account?.provider,
				expiresAt: user.expiresAt,
			});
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
			} else if (token.id && !token.role) {
				// If we have an ID but no role, it might be a stale session.
				// Try to fetch the role from the database.
				try {
					const dbUser = await fetchQuery(api.authAdapter.getUser, {
						id: token.id as Id<"users">,
						secret: env.CONVEX_AUTH_ADAPTER_SECRET,
					});
					if (dbUser) {
						token.role = dbUser.role;
						token.active = dbUser.active;
						token.expiresAt = dbUser.expiresAt;
					}
				} catch (error) {
					console.error("Failed to fetch user role for token:", error);
				}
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
