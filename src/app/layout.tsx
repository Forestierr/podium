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
			<head>
				<link rel="icon" href="/favicon.ico" />
				<link
					rel="icon"
					type="image/png"
					sizes="16x16"
					href="/favicon-16x16.png"
				/>
				<link
					rel="icon"
					type="image/png"
					sizes="32x32"
					href="/favicon-32x32.png"
				/>
				<link
					rel="apple-touch-icon"
					sizes="180x180"
					href="/apple-touch-icon.png"
				/>
				<link rel="manifest" href="/manifest.json" />
				<meta name="theme-color" content="#000000" />
			</head>
			<body
				className={`${inter.className} bg-white min-h-screen text-[#111111]`}
			>
				<ConvexClientProvider session={session}>
					{/* Main content */}
					<main className="p-8 bg-white min-h-screen">{children}</main>

					{/* Footer global minimaliste */}
					<footer className="bg-gray-100 shadow-inner p-6 text-center text-sm text-gray-700 rounded-t-xl">
						© 2025 Podium
					</footer>
				</ConvexClientProvider>
			</body>
		</html>
	);
}
