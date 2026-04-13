import NextAuth from "next-auth";
import { cache } from "react";
import { authConfig } from "./config";

import EmailProvider from "next-auth/providers/nodemailer";
import CredentialsProvider from "next-auth/providers/credentials";
import { env } from "~/env";
import { fetchQuery } from "convex/nextjs";
import { api } from "convex/_generated/api";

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
			},
			async authorize(credentials) {
				if (!credentials?.code) return null;

				const result = await fetchQuery(api.judge.getJudgeByAccessCode, {
					accessCode: credentials.code as string,
				});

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
			},
		}),
	],
	session: { strategy: "jwt" },
});

const auth = cache(uncachedAuth);

export { auth, handlers, signIn, signOut };
