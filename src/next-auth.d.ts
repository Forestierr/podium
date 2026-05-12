import type { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
	interface Session {
		user: {
			id: string;
			role?: "admin" | "judge";
			active?: boolean;
			expiresAt?: number;
			allowedSignInAfter?: number;
			competitionId?: string;
		} & DefaultSession["user"];
	}

	interface User extends DefaultUser {
		id: string;
		role?: "admin" | "judge";
		active?: boolean;
		expiresAt?: number;
		allowedSignInAfter?: number;
		competitionId?: string;
	}
}

declare module "@auth/core/adapters" {
	interface AdapterUser {
		id: string;
		role?: "admin" | "judge";
		active?: boolean;
		expiresAt?: number;
		allowedSignInAfter?: number;
		competitionId?: string;
	}
}
