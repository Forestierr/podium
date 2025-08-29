// components/PopupLogin.tsx
"use client";

import { useEffect } from "react";
import { Button } from "./ui/button";

interface PopupLoginProps {
	onClose?: () => void;
}

export function PopupLogin({ onClose }: PopupLoginProps) {
	// Fermer le popup avec Échap
	useEffect(() => {
		const handleEsc = (e: KeyboardEvent) => {
			if (e.key === "Escape" && onClose) onClose();
		};
		window.addEventListener("keydown", handleEsc);
		return () => window.removeEventListener("keydown", handleEsc);
	}, [onClose]);

	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
			onClick={onClose} // clic sur le fond ferme le popup
		>
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: <explanation> */}
			<div
				className="bg-white rounded-xl shadow-xl w-96 p-6 relative"
				onClick={(e) => e.stopPropagation()} // empêcher la propagation
			>
				{/* Bouton fermer */}
				{/* biome-ignore lint/a11y/useButtonType: <explanation> */}
				<button
					className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 font-bold"
					onClick={onClose}
				>
					×
				</button>

				<h2 className="text-2xl font-bold mb-4">Connexion Admin</h2>

				{/* Formulaire login (colleague fera la logique) */}
				<div className="space-y-4">
					<input
						type="email"
						placeholder="Email"
						className="w-full border border-gray-300 rounded-lg p-2"
					/>
					<input
						type="password"
						placeholder="Mot de passe"
						className="w-full border border-gray-300 rounded-lg p-2"
					/>
					<Button className="w-full bg-purple-600 text-white hover:bg-purple-700 transition-colors">
						Se connecter
					</Button>
				</div>
			</div>
		</div>
	);
}
