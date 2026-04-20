"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "./ui/button";

export function Footer({
	className,
}: {
	className?: string;
}) {
	const { status } = useSession();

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
						La solution de référence pour la notation en gymnastique
					</p>
				</div>

				{/* Bottom row: copyright + discrete links */}
				<div className="border-t border-gray-800 pt-4 flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm gap-4">
					<div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
						<p>&copy; {new Date().getFullYear()} Podium.</p>
						<div className="flex items-center gap-4">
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
						</div>
					</div>

					{status === "authenticated" && (
						<div className="flex items-center gap-6">
							<Link
								href="/admin"
								className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
							>
								Espace Admin
							</Link>
							<button
								type="button"
								onClick={() => signOut()}
								className="hover:text-white transition-colors underline underline-offset-4 decoration-gray-700"
							>
								Déconnexion
							</button>
						</div>
					)}
				</div>
			</div>
		</footer>
	);
}
