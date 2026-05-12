import NextAuth from "next-auth";
import { authConfig } from "~/server/auth/config";

const { auth } = NextAuth(authConfig);

export default auth((request) => {
	const { pathname } = new URL(request.url);

	const publicPaths = [
		"/",
		"/athlete",
		"/competition",
		"/judge",
		"/api",
		"/about",
		"/contact",
		"/legal",
		"/privacy",
	];

	const isPublicPath = publicPaths.some(
		(path) => pathname === path || pathname.startsWith(path + "/"),
	);

	// Special case: /judge/competition and its subpaths are NOT public
	if (pathname.startsWith("/judge/competition")) {
		if (!request.auth) {
			return Response.redirect(new URL("/", request.url));
		}
		return;
	}

	// Allow other public paths
	if (isPublicPath) {
		return;
	}

	// Reject everything else if not authenticated
	if (!request.auth) {
		return Response.redirect(new URL("/", request.url));
	}
});

export const config = {
	matcher: ["/((?!_next/static|_next/image|.*\\.).*)"],
};
