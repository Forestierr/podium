import NextAuth from "next-auth";
import { authConfig } from "~/server/auth/config";

const { auth } = NextAuth(authConfig);

export default auth((request) => {
	const { pathname } = new URL(request.url);

	// Allow unauthenticated access
	if (
		pathname === "/" ||
		pathname === "/athlete" ||
		pathname.startsWith("/athlete/") ||
		pathname === "/competition" ||
		pathname.startsWith("/competition/")
	) {
		return;
	}

	// Reject everything else if not authenticated
	if (!request.auth) {
		return Response.redirect(new URL("/", request.url));
	}
});

export const config = {
	matcher: [
  		"/((?!_next/static|_next/image|favicon.ico|icon.svg|icon-text.svg|manifest.json|manifest-icon-512x512.png).*)"
	],
};
