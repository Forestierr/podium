import "~/app/globals.css";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { redirect } from "next/navigation";
import type React from "react";

import ConvexClientProvider from "~/components/ConvexClientProvider";
import { Button } from "~/components/ui/button";
import { auth, signIn } from "~/server/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Podium",
	description: "Système de gestion des compétitions de gymnastique",
};

export function SignIn() {
	return (
		<form
			action={async () => {
				"use server";
				const t = await auth();
				// Skip sign-in screen if the user is already signed in
				if ((await auth()) !== null) {
					redirect("/loggedin");
				}

				await signIn(undefined, { redirectTo: "/loggedin" });
			}}
		>
			<Button type="submit">Sign in</Button>
		</form>
	);
}

export default async function RootLayout({
	children,
}: { children: React.ReactNode }) {
	const session = await auth();
	return (
		<html lang="fr">
			<body
				className={`${inter.className} bg-white min-h-screen text-gray-900`}
			>
				<ConvexClientProvider session={session}>
					{/* Global minimalist header */}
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

					<SignIn />

					{/* Main content */}
					<main className="p-8 bg-white min-h-screen">{children}</main>

					{/* Footer global minimalist */}
					<footer className="bg-gray-100 shadow-inner p-6 text-center text-sm text-gray-700 rounded-t-xl">
						© 2025 Podium
					</footer>
				</ConvexClientProvider>
			</body>
		</html>
	);
}
