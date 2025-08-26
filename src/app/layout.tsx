import "~/styles/globals.css";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { env } from "../env.js";

export const metadata: Metadata = {
	title: "Podium",
	description: "Solution de notation pour la gymnastique",
	icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
	subsets: ["latin"],
	variable: "--font-geist-sans",
});

const convexUrl = env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
	throw new Error("NEXT_PUBLIC_CONVEX_URL is not defined in env.js");
}
const convex = new ConvexReactClient(convexUrl);

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="fr" className={`${geist.variable}`}>
			<body>
				<ConvexProvider client={convex}>{children}</ConvexProvider>
			</body>
		</html>
	);
}
