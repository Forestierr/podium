import NextAuth from "next-auth";
import { cache } from "react";
import { authConfig } from "./config";

import { api } from "convex/_generated/api";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import CredentialsProvider from "next-auth/providers/credentials";
import EmailProvider from "next-auth/providers/nodemailer";
import { env } from "~/env";

// Ensure AUTH_URL is set for NextAuth, using PODIUM_PUBLIC_SITE_URL as fallback
if (!process.env.AUTH_URL && env.PODIUM_PUBLIC_SITE_URL) {
	process.env.AUTH_URL = env.PODIUM_PUBLIC_SITE_URL;
}

const {
	auth: uncachedAuth,
	handlers,
	signIn,
	signOut,
} = NextAuth({
	...authConfig,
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
			id: "email-judge",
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
		CredentialsProvider({
			id: "judge-code",
			name: "Code de Juge",
			credentials: {
				code: { label: "Code", type: "text" },
				fingerprint: { label: "Fingerprint", type: "text" },
			},
			async authorize(credentials) {
				console.log("authorize called with:", credentials);
				if (!credentials?.code) return null;

				try {
					const result = await fetchMutation(api.judge.verifyJudgeCode, {
						accessCode: credentials.code as string,
						fingerprint: (credentials.fingerprint as string) || "unknown",
					});
					console.log("fetchMutation result:", result);

					if (result) {
						return {
							id: result._id,
							email: result.email,
							name: result.name,
							role: result.role,
							active: result.active,
							expiresAt: result.expiresAt,
							competitionId: result.competitionId,
						};
					}
					return null;
				} catch (error) {
					console.error("fetchMutation error:", error);
					// If the error message is about rate limit, we can't easily pass it back to the client
					// via the standard authorize return, but NextAuth will catch it.
					return null;
				}
			},
		}),
	],
	session: { strategy: "jwt" },
});

const auth = cache(uncachedAuth);

export { auth, handlers, signIn, signOut };
