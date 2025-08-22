import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
	return (
		<footer id="contact" className="bg-gray-900 text-white py-20 relative">
			<div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
				{/* Infos de contact */}
				<div>
					<div className="flex items-center mb-6">
						<div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
							<span className="text-white font-bold text-lg">P</span>
						</div>
						<span className="text-2xl font-semibold">Podium</span>
					</div>

					<p className="text-gray-300 mb-8 text-lg leading-relaxed">
						La solution de référence pour la notation en gymnastique. Développée
						par des experts pour les professionnels du sport.
					</p>

					<div className="space-y-4 text-gray-300">
						<a
							href="mailto:contact@gymnscore.com"
							className="flex items-center hover:text-white transition"
						>
							<Mail className="w-5 h-5 mr-3" />
							contact@podium.com
						</a>
						<a
							href="tel:+33123456789"
							className="flex items-center hover:text-white transition"
						>
							<Phone className="w-5 h-5 mr-3" />
							+41 1 23 45 67 89
						</a>
						<a
							href="https://maps.google.com/?q=Paris"
							target="_blank"
							rel="noopener noreferrer"
							className="flex items-center hover:text-white transition"
						>
							<MapPin className="w-5 h-5 mr-3" />
							Yverdon, Suisse
						</a>
					</div>
				</div>

				{/* Formulaire de contact */}
				<div className="bg-gray-800 rounded-2xl p-8 shadow-lg">
					<h3 className="text-xl font-semibold mb-6">
						Envoyez-nous un message
					</h3>
					<form className="space-y-4">
						<div>
							<input
								type="text"
								placeholder="Votre nom"
								className="w-full rounded-lg px-4 py-3 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
							/>
						</div>
						<div>
							<input
								type="email"
								placeholder="Votre email"
								className="w-full rounded-lg px-4 py-3 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
							/>
						</div>
						<div>
							<textarea
								placeholder="Votre message"
								rows={4}
								className="w-full rounded-lg px-4 py-3 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none"
							/>
						</div>
						<button
							type="submit"
							className="w-full bg-blue-600 hover:bg-blue-700 transition text-white font-semibold py-3 rounded-lg shadow-md"
						>
							Envoyer
						</button>
					</form>
				</div>
			</div>

			{/* Bas de page */}
			<div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400 text-sm">
				<p>&copy; 2025 Podium. Tous droits réservés.</p>
			</div>
		</footer>
	);
}
