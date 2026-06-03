import "~/app/globals.css";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type React from "react";

import ConvexClientProvider from "~/components/ConvexClientProvider";
import { Toaster } from "~/components/ui/sonner";

import { auth } from "~/server/auth";

const inter = Inter({ subsets: ["latin"] });

const baseUrl = process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch";

export const metadata: Metadata = {
	metadataBase: new URL(baseUrl),
	title: {
		default: "Podium | Notation de Gymnastique en Temps Réel",
		template: "%s | Podium",
	},
	description:
		"La solution moderne et performante pour la gestion et la notation en temps réel des compétitions de gymnastique, compatible FSG et GymVaud.",
	viewport: {
		width: "device-width",
		initialScale: 1,
		maximumScale: 1,
	},
	keywords: [
		"gymnastique",
		"notation",
		"compétition",
		"score",
		"live",
		"fsg",
		"gymvaud",
		"podium",
	],
	authors: [{ name: "Podium Team" }],
	creator: "Podium Team",
	alternates: {
		canonical: "/",
	},
	openGraph: {
		type: "website",
		locale: "fr_CH",
		url: baseUrl,
		siteName: "Podium",
		title: "Podium | Notation de Gymnastique en Temps Réel",
		description:
			"Suivez vos athlètes préférés et gérez vos compétitions de gymnastique en toute simplicité.",
	},
	twitter: {
		card: "summary_large_image",
		title: "Podium | Notation de Gymnastique",
		description: "Le futur de la notation en gymnastique est ici.",
	},
	robots: {
		index: true,
		follow: true,
	},
};

export default async function RootLayout({
	children,
}: { children: React.ReactNode }) {
	const session = await auth();
	return (
		<html lang="fr">
			<head>
				<link rel="icon" href="/favicon-dark.ico" />
				<link
					rel="icon"
					href="/favicon.ico"
					media="(prefers-color-scheme: dark)"
				/>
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
			<body className={`${inter.className} min-h-screen`}>
				<ConvexClientProvider session={session}>
					<Toaster />
					{/* Main content */}
					<main className="min-h-screen">{children}</main>
				</ConvexClientProvider>
			</body>
		</html>
	);
}
