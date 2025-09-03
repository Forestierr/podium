"use client";

import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

import { PopupLogin } from "./PopUpLogin";
import { Button } from "./ui/button";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
export function Header({ children }: { children?: React.ReactNode }) {
	const router = useRouter();
	const pathname = usePathname();

	const [showLogin, setShowLogin] = useState(false);
	const { status } = useSession(); // Get session status

	// Effect to close the dialog when authenticated
	useEffect(() => {
		if (status === "authenticated" && showLogin) {
			setShowLogin(false);
		}
	}, [status, showLogin]);

	const scrollToSection = (id: string) => {
		const el = document.getElementById(id);
		if (el) {
			el.scrollIntoView({ behavior: "smooth" });
		}
	};

	return (
		<>
			<header className="w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between items-center py-4">
						{/* Logo */}
						<div className="flex items-center">
							<div className="bg-primary rounded-lg flex items-center justify-center mr-3">
								<img
									src="/icon-text.svg"
									alt="Podium Logo"
									width={725}
									height={163}
									className="h-8 w-auto fill-current text-gray-700"
								/>
							</div>
						</div>

						{/* Nav sections */}
						<nav className="hidden md:flex items-center space-x-6">
							{children}
						</nav>

						{/* Boutons */}
						<div className="flex items-center space-x-4">
							{pathname === "/" && (
								<Button
									size="lg"
									className="px-8 py-4 bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:scale-105 transition-transform"
									onClick={() => router.push("/competition")}
								>
									Voir les compétitions
								</Button>
							)}
							{status === "unauthenticated" ? ( // Conditionally render login or logout button
								<Dialog open={showLogin} onOpenChange={setShowLogin}>
									<DialogTrigger asChild>
										<Button className="bg-white text-gray-900 hover:bg-purple-600 hover:text-white border border-gray-300 transition-colors">
											Connexion
										</Button>
									</DialogTrigger>
									<DialogContent>
										<DialogHeader>
											<DialogTitle>Connexion Admin</DialogTitle>
										</DialogHeader>
										<PopupLogin onClose={() => setShowLogin(false)} />
									</DialogContent>
								</Dialog>
							) : (
								<Button
									className="bg-white text-gray-900 hover:bg-purple-600 hover:text-white border border-gray-300 transition-colors"
									onClick={() => signOut()} // Use signOut function
								>
									Déconnexion
								</Button>
							)}
						</div>
					</div>
				</div>
			</header>
		</>
	);
}
