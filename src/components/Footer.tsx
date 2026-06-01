"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { PopupLogin } from "./PopUpLogin";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";

export function Footer({
	className,
}: {
	className?: string;
}) {
	const { data: session, status } = useSession();
	const [showLogin, setShowLogin] = useState(false);

	const isAdmin = session?.user?.role === "admin";

	return (
		<footer
			id="contact"
			className={`bg-gray-900 text-white py-6 relative ${className || ""}`}
		>
			<div className="mx-auto px-6 lg:px-8">
				{/* Top row: brand + tagline */}
				<div className="flex flex-col md:flex-row justify-between items-center mb-4 text-center md:text-left gap-4">
					<span className="text-xl font-semibold">Podium</span>
					<p className="text-gray-300 text-base">
						La solution moderne pour la notation en gymnastique
					</p>
				</div>

				{/* Bottom row: copyright + discrete links */}
				<div className="border-t border-gray-800 pt-4 flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm gap-6">
					<p className="md:mr-auto">
						&copy; {new Date().getFullYear()} Podium.
					</p>

					<div className="grid grid-cols-2 gap-x-8 gap-y-4 md:flex md:items-center md:gap-6 text-center md:text-left">
						<Link
							href="/about"
							className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
						>
							À propos
						</Link>
						<Link
							href="/contact"
							className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
						>
							Contact
						</Link>
						<Link
							href="/legal"
							className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
						>
							Mentions légales
						</Link>
						<Link
							href="/privacy"
							className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
						>
							Confidentialité
						</Link>

						{status === "loading" ? (
							<div className="w-20 h-4 bg-gray-800 animate-pulse rounded col-span-2 md:col-span-1" />
						) : status === "authenticated" ? (
							<>
								{isAdmin && (
									<Link
										href="/admin"
										className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
									>
										Espace Admin
									</Link>
								)}
								<button
									type="button"
									onClick={() => signOut()}
									className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
								>
									Déconnexion
								</button>
							</>
						) : (
							<Dialog open={showLogin} onOpenChange={setShowLogin}>
								<DialogTrigger asChild>
									<button
										id="login-button"
										type="button"
										className="hover:text-white col-span-2 justify-self-center transition-colors underline underline-offset-4 decoration-gray-700 text-left md:mr-auto"
									>
										Connexion
									</button>
								</DialogTrigger>
								<DialogContent>
									<DialogHeader>
										<DialogTitle>Connexion Admin</DialogTitle>
									</DialogHeader>
									<PopupLogin onClose={() => setShowLogin(false)} />
								</DialogContent>
							</Dialog>
						)}
					</div>
				</div>
			</div>
		</footer>
	);
}
