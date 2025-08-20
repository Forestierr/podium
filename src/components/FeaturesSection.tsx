import {
	BarChart3,
	Calculator,
	Clock,
	Shield,
	Smartphone,
	Users,
} from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";

const features = [
	{
		icon: Calculator,
		title: "Calcul automatique",
		description:
			"Calculs instantanés des notes selon les règlements FIG. Réduction des erreurs humaines et gain de temps précieux.",
	},
	{
		icon: Clock,
		title: "Temps réel",
		description:
			"Synchronisation en temps réel entre tous les appareils. Les résultats sont mis à jour instantanément pour tous les participants.",
	},
	{
		icon: Shield,
		title: "Sécurité des données",
		description:
			"Sauvegarde automatique et chiffrement des données. Vos compétitions sont protégées et sauvegardées.",
	},
	{
		icon: Users,
		title: "Multi-juges",
		description:
			"Gestion simultanée de plusieurs juges par agrès. Interface adaptée à chaque rôle (juge D, juge E, arbitre).",
	},
	{
		icon: BarChart3,
		title: "Statistiques avancées",
		description:
			"Analyses détaillées des performances. Historiques, comparaisons et rapports complets pour chaque gymnaste.",
	},
	{
		icon: Smartphone,
		title: "Multi-plateforme",
		description:
			"Disponible sur tablette, smartphone et ordinateur. Interface optimisée pour chaque type d'écran.",
	},
];

export function FeaturesSection() {
	return (
		<section id="fonctionnalites" className="py-20 bg-gray-50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="text-center mb-16">
					<h2 className="text-3xl lg:text-4xl text-gray-900 mb-4">
						Fonctionnalités puissantes
					</h2>
					<p className="text-xl text-gray-600 max-w-3xl mx-auto">
						Découvrez tous les outils nécessaires pour organiser et gérer vos
						compétitions de gymnastique avec efficacité et précision.
					</p>
				</div>

				<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
					{features.map((feature, index) => (
						<Card
							// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
							key={index}
							className="bg-white hover:shadow-lg transition-shadow duration-300"
						>
							<CardHeader>
								<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
									<feature.icon className="w-6 h-6 text-blue-600" />
								</div>
								<CardTitle className="text-xl">{feature.title}</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription className="text-gray-600">
									{feature.description}
								</CardDescription>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
