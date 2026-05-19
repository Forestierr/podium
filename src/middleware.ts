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
		(path) => pathname === path || pathname.startsWith(`${path}/`),
	);

	const user = request.auth?.user;

	// Protect /admin routes
	if (pathname.startsWith("/admin")) {
		if (!user || user.role !== "admin") {
			return Response.redirect(new URL("/", request.url));
		}
		return;
	}

	// Protect /judge/competition and its subpaths
	if (pathname.startsWith("/judge/competition")) {
		if (!user || (user.role !== "judge" && user.role !== "admin")) {
			return Response.redirect(new URL("/", request.url));
		}
		return;
	}

	// Allow other public paths
	if (isPublicPath) {
		return;
	}

	// Reject everything else if not authenticated
	if (!user) {
		return Response.redirect(new URL("/", request.url));
	}
});

export const config = {
	matcher: ["/((?!_next/static|_next/image|.*\\.).*)"],
};
