import "~/globals.css";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Inter } from "next/font/google";
import type React from "react";
import type { Metadata } from "next";

import { env } from "~/env";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Podium",
	description: "Système de gestion des compétitions de gymnastique",
};

const convexUrl = env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
	throw new Error("NEXT_PUBLIC_CONVEX_URL is not defined in env.js");
}
const convex = new ConvexReactClient(convexUrl);

const convexUrl = env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
	throw new Error("NEXT_PUBLIC_CONVEX_URL is not defined in env.js");
}
const convex = new ConvexReactClient(convexUrl);

export default function RootLayout({
	children,
}: { children: React.ReactNode }) {
	return (
		<html lang="fr">
			<body
				className={`${inter.className} bg-white min-h-screen text-gray-900`}
			>
				<ConvexProvider client={convex}>
					{/* Header global minimaliste */}
					<header className="bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-md p-6 flex justify-between items-center rounded-b-xl">
						<h1 className="text-2xl font-bold">Podium</h1>
						<nav className="space-x-4">
							<a
								href="/"
								className="hover:text-yellow-300 transition-colors font-semibold"
							>
								Accueil
							</a>
							<a
								href="/competitions"
								className="hover:text-yellow-300 transition-colors font-semibold"
							>
								Compétitions
							</a>
							<a
								href="/athletes/1"
								className="hover:text-yellow-300 transition-colors font-semibold"
							>
								Exemple Athlète
							</a>
						</nav>
					</header>

					{/* Contenu principal */}
					<main className="p-8 bg-white min-h-screen">{children}</main>

					{/* Footer global minimaliste */}
					<footer className="bg-gray-100 shadow-inner p-6 text-center text-sm text-gray-700 rounded-t-xl">
						© 2025 Podium
					</footer>
				</ConvexProvider>
			</body>
		</html>
	);
}
