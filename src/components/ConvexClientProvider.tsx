"use client";

import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import type { Session } from "next-auth";
import { SessionProvider, useSession } from "next-auth/react";
import { type ReactNode, useMemo } from "react";

import { env } from "~/env";

// biome-ignore lint/style/noNonNullAssertion: no comment
const convex = new ConvexReactClient(env.NEXT_PUBLIC_CONVEX_URL!);

export default function ConvexClientProvider({
	children,
	session,
}: {
	children: ReactNode;
	session: Session | null;
}) {
	return (
		<SessionProvider session={session}>
			<ConvexProviderWithAuth client={convex} useAuth={useAuth}>
				{children}
			</ConvexProviderWithAuth>
		</SessionProvider>
	);
}

function useAuth() {
	const { data: session, update } = useSession();

	const convexToken = convexTokenFromSession(session);
	// biome-ignore lint/correctness/useExhaustiveDependencies: no comment
	return useMemo(
		() => ({
			isLoading: false,
			isAuthenticated: session !== null,
			fetchAccessToken: async ({
				forceRefreshToken,
			}: {
				forceRefreshToken: boolean;
			}) => {
				if (forceRefreshToken) {
					const session = await update();

					return convexTokenFromSession(session);
				}
				return convexToken;
			},
		}),
		// We only care about the user changes, and don't want to
		// bust the memo when we fetch a new token.
		[JSON.stringify(session?.user)],
	);
}

function convexTokenFromSession(session: Session | null): string | null {
	return session?.convexToken ?? null;
}
