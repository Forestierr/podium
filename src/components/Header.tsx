import { Button } from "~/components/ui/button";

export function Header() {
	return (
		<header className="w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center py-4">
					<div className="flex items-center">
						<div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
							<span className="text-white font-bold">G</span>
						</div>
						<span className="text-xl font-semibold text-gray-900">
							GymnScore
						</span>
					</div>

					<nav className="hidden md:flex items-center space-x-8">
						<a
							href="#fonctionnalites"
							className="text-gray-600 hover:text-gray-900 transition-colors"
						>
							Fonctionnalités
						</a>
						<a
							href="#demo"
							className="text-gray-600 hover:text-gray-900 transition-colors"
						>
							Démo
						</a>
						<a
							href="#prix"
							className="text-gray-600 hover:text-gray-900 transition-colors"
						>
							Tarifs
						</a>
						<a
							href="#contact"
							className="text-gray-600 hover:text-gray-900 transition-colors"
						>
							Contact
						</a>
					</nav>

					<div className="flex items-center space-x-4">
						<Button variant="ghost" className="hidden sm:inline-flex">
							Connexion
						</Button>
						<Button>Essai gratuit</Button>
					</div>
				</div>
			</div>
		</header>
	);
}
