import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
	return (
		<footer id="contact" className="bg-gray-900 text-white py-16">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid md:grid-cols-4 gap-8">
					<div className="md:col-span-2">
						<div className="flex items-center mb-4">
							<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
								<span className="text-white font-bold">G</span>
							</div>
							<span className="text-xl font-semibold">GymnScore</span>
						</div>
						<p className="text-gray-300 mb-6">
							La solution de référence pour la notation en gymnastique.
							Développée par des experts pour les professionnels du sport.
						</p>
						<div className="space-y-2">
							<div className="flex items-center text-gray-300">
								<Mail className="w-4 h-4 mr-3" />
								<span>contact@gymnscore.com</span>
							</div>
							<div className="flex items-center text-gray-300">
								<Phone className="w-4 h-4 mr-3" />
								<span>+33 1 23 45 67 89</span>
							</div>
							<div className="flex items-center text-gray-300">
								<MapPin className="w-4 h-4 mr-3" />
								<span>Paris, France</span>
							</div>
						</div>
					</div>

					<div>
						<h3 className="font-semibold mb-4">Produit</h3>
						<ul className="space-y-2 text-gray-300">
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Fonctionnalités
								</a>
							</li>
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Tarifs
								</a>
							</li>
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Démo
								</a>
							</li>
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Documentation
								</a>
							</li>
						</ul>
					</div>

					<div>
						<h3 className="font-semibold mb-4">Support</h3>
						<ul className="space-y-2 text-gray-300">
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Centre d'aide
								</a>
							</li>
							<li>
								<a href="#" className="transition-colors hover:text-white">
									Formation
								</a>
							</li>
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Contact
								</a>
							</li>
							<li>
								<a href="#" className="hover:text-white transition-colors">
									Statut des services
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
					<p>&copy; 2025 GymnScore. Tous droits réservés.</p>
				</div>
			</div>
		</footer>
	);
}
