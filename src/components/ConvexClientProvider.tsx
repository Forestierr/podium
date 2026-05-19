"use client";

import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import type { Session } from "next-auth";
import { SessionProvider, useSession } from "next-auth/react";
import { type ReactNode, useEffect, useMemo, useRef } from "react";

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
	const { data: session, status } = useSession();

	const convexToken = convexTokenFromSession(session);
	const tokenRef = useRef<string | null>(convexToken);

	useEffect(() => {
		tokenRef.current = convexToken;
	}, [convexToken]);

	return useMemo(
		() => ({
			isLoading: status === "loading",
			isAuthenticated: status === "authenticated",
			fetchAccessToken: async () => {
				return tokenRef.current;
			},
		}),
		[status],
	);
}

function convexTokenFromSession(session: Session | null): string | null {
	return session?.convexToken ?? null;
}
