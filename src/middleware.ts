import { auth } from "~/server/auth";

export default auth((request) => {
	const { pathname } = new URL(request.url);

	// Allow unauthenticated access to "/" and "/home"
	if (
		pathname === "/" ||
		pathname === "/home" ||
		pathname === "/athlete" ||
		pathname === "/competitions"
	) {
		return;
	}

	// Reject everything else if not authenticated
	if (!auth) {
		return Response.redirect(new URL("/", request.url));
	}
});

export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
