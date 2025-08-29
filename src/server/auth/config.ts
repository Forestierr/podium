import { SignJWT, importPKCS8 } from "jose";
import type { NextAuthConfig } from "next-auth";
import EmailProvider from "next-auth/providers/nodemailer";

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
	providers: [
		EmailProvider({
			id: "email-admin",
			name: "Email (Admin)",
			server: {
				host: env.SMTP_HOST,
				port: Number(env.SMTP_PORT),
				auth: {
					user: env.SMTP_USER,
					pass: env.SMTP_PASSWORD,
				},
			},
			from: env.EMAIL_FROM,
		}),
		EmailProvider({
			id: "email-judge", // Unique ID for judge email login
			name: "Email (Juge)",
			server: {
				host: env.SMTP_HOST,
				port: Number(env.SMTP_PORT),
				auth: {
					user: env.SMTP_USER,
					pass: env.SMTP_PASSWORD,
				},
			},
			from: env.EMAIL_FROM,
			// Token lifetime for judges: 5 days
			maxAge: 5 * 24 * 60 * 60,
		}),
	],
	adapter: ConvexAdapter,
	callbacks: {
		async signIn({ user }) {
			// Only allow seeded admins to log in
			if (user.role === "admin") {
				return true;
			}

			if (user.role === "judge") {
				const now = Date.now();

				// Check if the judge account is active and not expired.
				// We assume 'active' is set to true by the admin when inviting,
				// and 'expiresAt' defines when their access is revoked.
				if (
					user.active && // Account must be active
					(!user.expiresAt || user.expiresAt >= now) && // Account must not be expired
					(!user.allowedSignInAfter || user.allowedSignInAfter <= now) // Current time must be on or after allowedSignInAfter
				) {
					return true; // Judge is allowed to sign in
				}
				// TODO Disable active, set time to undefined
			}
			return false;
		},

		// Attach a JWT
		// for authenticating with Convex
		async session({ user, session }) {
			session.user.role = user.role;
			session.user.active = user.active;
			session.user.expiresAt = user.expiresAt;
			session.user.allowedSignInAfter = user.allowedSignInAfter;

			const privateKey = await importPKCS8(
				// biome-ignore lint/style/noNonNullAssertion: We know this is defined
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
