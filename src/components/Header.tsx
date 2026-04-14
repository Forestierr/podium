"use client";

import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { redirect, usePathname, useRouter } from "next/navigation";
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
	const [showSidebar, setShowSidebar] = useState(false);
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
			<header className="w-full bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between items-center py-4">
						{/* Logo */}
						<div className="flex items-center">
							<div className="rounded-lg flex items-center justify-center mr-3">
								{/* Logo desktop */}
								<img
									src="/icon-text.svg"
									alt="Podium Logo"
									className="hidden md:block h-8 w-auto max-w-[160px] fill-current text-background dark:invert"
								/>
								{/* Logo mobile */}
								<img
									src="/icon.svg"
									alt="Podium Icon"
									className="md:hidden h-8 w-auto max-w-[40px] fill-current text-foreground dark:invert"
								/>
							</div>
						</div>
						{/* Nav sections desktop */}
						<nav className="hidden md:flex items-center space-x-6">
							{children}
						</nav>

						<div className="hidden md:flex items-center space-x-2">
							{pathname === "/" && (
								<Button
									className="items-center bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg transform hover:scale-105 transition-transform"
									onClick={() => {
										setShowSidebar(false);
										router.push("/competition");
									}}
								>
									Voir les compétitions
								</Button>
							)}
							{status === "unauthenticated" ? (
								<Dialog open={showLogin} onOpenChange={setShowLogin}>
									<DialogTrigger asChild>
										<Button
											variant="outline"
											className="items-center transition-colors"
										>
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
								<div className="flex items-center space-x-2">
									<Button
										variant="default"
										className="items-center "
										onClick={() => {
											router.push("/admin");
										}}
									>
										Espace Admin
									</Button>
									<Button
										variant="outline"
										className="items-center transition-colors"
										onClick={() => {
											setShowSidebar(false);
											signOut();
										}}
									>
										Déconnexion
									</Button>
								</div>
							)}
						</div>

						{/* Burger menu for mobile (à droite) */}
						<div className="md:hidden flex items-center ml-auto">
							<button
								className="flex items-center p-2 rounded text-muted-foreground hover:bg-accent focus:outline-none"
								aria-label="Ouvrir le menu"
								onClick={() => setShowSidebar(true)}
								type="button"
							>
								<svg
									width="32"
									height="32"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
									className="feather feather-menu"
									role="img"
									aria-label="Menu"
								>
									<title>Menu</title>
									<line x1="3" y1="12" x2="21" y2="12" />
									<line x1="3" y1="6" x2="21" y2="6" />
									<line x1="3" y1="18" x2="21" y2="18" />
								</svg>
							</button>
						</div>
					</div>
				</div>
				{/* Sidebar for mobile navigation with animation */}
				<div
					className={`fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex transition-opacity duration-300 ${showSidebar ? "opacity-100 pointer-events-auto" : "hidden opacity-0 pointer-events-none"}`}
				>
					<div
						className={`bg-card w-64 h-auto shadow-lg p-6 flex flex-col rounded-md border-l border-border transform transition-transform duration-300 ${showSidebar ? "translate-x-0" : "translate-x-full"}`}
						style={{ right: 0, position: "absolute", top: 0 }}
					>
						<button
							className="self-end mb-4 p-2 rounded text-muted-foreground hover:bg-accent focus:outline-none"
							aria-label="Fermer le menu"
							onClick={() => setShowSidebar(false)}
							type="button"
						>
							<svg
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="feather feather-x"
								role="img"
								aria-label="Fermer"
							>
								<title>Fermer</title>
								<line x1="18" y1="6" x2="6" y2="18" />
								<line x1="6" y1="6" x2="18" y2="18" />
							</svg>
						</button>
						{children && (
							<nav
								className="flex flex-col space-y-4 mb-6"
								onClick={() => setShowSidebar(false)}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										setShowSidebar(false);
									}
								}}
							>
								{children}
							</nav>
						)}
						{/* Connection button in sidebar */}
						{pathname === "/" && (
							<Button
								size="lg"
								className="mb-4 px-8 py-4 bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg transform hover:scale-105 transition-transform"
								onClick={() => {
									setShowSidebar(false);
									router.push("/competition");
								}}
							>
								Voir les compétitions
							</Button>
						)}
						{status === "unauthenticated" ? (
							<Dialog open={showLogin} onOpenChange={setShowLogin}>
								<DialogTrigger asChild>
									<Button variant="outline" className="w-full">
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
							<div className="flex flex-col space-y-4">
								<Button
									variant="default"
									className="w-full"
									onClick={() => {
										setShowSidebar(false);
										router.push("/admin");
									}}
								>
									Espace Admin
								</Button>
								<Button
									variant="outline"
									className="w-full"
									onClick={() => {
										setShowSidebar(false);
										signOut();
									}}
								>
									Déconnexion
								</Button>
							</div>
						)}
					</div>
					{/* Click outside to close */}
					<div
						className="flex-1"
						onClick={() => setShowSidebar(false)}
						tabIndex={0}
						role="button"
						aria-label="Fermer la sidebar"
						onKeyDown={(e) => {
							if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
								setShowSidebar(false);
							}
						}}
					/>
				</div>
			</header>
		</>
	);
}
