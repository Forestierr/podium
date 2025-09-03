import NextAuth from "next-auth";
import { cache } from "react";
import { authConfig } from "./config";

import EmailProvider from "next-auth/providers/nodemailer";
import { env } from "~/env";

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
	session: { strategy: "database" }, // JWT strategy is edge-safe
});

const auth = cache(uncachedAuth);

export { auth, handlers, signIn, signOut };
