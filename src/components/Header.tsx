"use client";


import { useState, useEffect } from "react";
import { PopupLogin } from "./PopUpLogin"; // notre popup auth
import { Button } from "./ui/button";

import {
	Dialog,
	DialogTrigger,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogContent, // Import DialogContent here
} from "./ui/dialog"; // Import Dialog and DialogTrigger

import { useSession, signOut } from "next-auth/react";


export function Header() {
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
							<div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
								<span className="text-white font-bold">P</span>
							</div>
							<span className="text-xl font-semibold text-gray-900">
								Podium
							</span>
						</div>

						{/* Nav sections */}
						<nav className="hidden md:flex items-center space-x-8">
							{["fonctionnalites", "démo", "prix", "FAQ", "contact"].map(
								(sec) => (
									<button
										type="button"
										key={sec}
										onClick={() => scrollToSection(sec)}
										className="text-gray-600 hover:text-gray-900 transition-colors font-medium"
									>
										{sec.charAt(0).toUpperCase() + sec.slice(1)}
									</button>
								),
							)}
						</nav>

						{/* Boutons */}
						<div className="flex items-center space-x-4">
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
							<Button
								className="bg-purple-600 text-white hover:bg-purple-700 transition-colors"
								onClick={() =>
									alert(
										"Démarrage de l'essai gratuit - Fonctionnalité de démonstration",
									)
								}
							>
								Essai gratuit
							</Button>
						</div>
					</div>
				</div>
			</header>
		</>
	);
}
