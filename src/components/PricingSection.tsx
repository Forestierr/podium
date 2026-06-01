import { Check } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "./ui/card";

const plans = [
	{
		name: "Découverte",
		price: "Gratuit",
		period: "pour essai",
		description: "Parfait pour tester l'application au sein de votre club",
		features: [
			"Jusqu'à 2 compétitions",
			"Support communautaire",
			"Toutes les fonctionnalités de base",
			"Export PDF des résultats",
		],
		popular: false,
	},
	{
		name: "Club Membre",
		price: "Gratuit",
		period: "pour les clubs",
		description: "Pour tous les clubs de gymnastique souhaitant se moderniser",
		features: [
			"Compétitions illimitées",
			"Support technique communautaire",
			"Formation en ligne incluse",
			"Statistiques par athlète",
			"Multi-utilisateurs",
			"Sauvegarde automatique",
		],
		popular: true,
	},
	{
		name: "Événement Régional",
		price: "Sur mesure",
		period: "contact requis",
		description: "Pour les grandes compétitions et championnats",
		features: [
			"Configuration assistée",
			"Installation sur site possible",
			"Réseau local dédié (si besoin)",
			"Personnalisation des diplômes",
			"Support dédié sur place",
			"Live TV / Stream intégré",
		],
		popular: false,
	},
];

export function PricingSection() {
	return (
		<section
			id="price"
			className="py-20 bg-gradient-to-b from-gray-50 via-white to-gray-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900"
		>
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				{/* Header */}
				<div className="text-center mb-16">
					<span className="inline-block text-sm font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase mb-3">
						Accès et Service
					</span>
					<h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
						Une solution pour tous les clubs
					</h2>
					<p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
						Podium est mis à disposition des clubs de gymnastique pour
						moderniser la gestion des concours. Choisissez le mode d'utilisation
						qui vous convient.
					</p>
				</div>

				{/* Grid */}
				<div className="grid md:grid-cols-3 gap-8">
					{plans.map((plan, index) => (
						<motion.div
							key={plan.name}
							initial={{ opacity: 0, y: 30 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.15 }}
						>
							<Card
								className={`relative bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-2 hover:shadow-xl hover:-translate-y-1 transform transition-all duration-300 ${
									plan.popular
										? "ring-2 ring-blue-600 shadow-lg md:scale-105"
										: ""
								}`}
							>
								{/* Badge Pro */}
								{plan.popular && (
									<Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md px-3 py-1 text-sm">
										⭐ Plus populaire
									</Badge>
								)}

								{/* Header card */}
								<CardHeader className="text-center pb-8">
									<CardTitle className="text-2xl font-semibold dark:text-white">
										{plan.name}
									</CardTitle>
									<div className="mt-4">
										<span className="text-4xl font-bold text-gray-900 dark:text-white">
											{plan.price}
										</span>
										{plan.period && (
											<span className="text-gray-600 dark:text-gray-400 ml-2 text-lg">
												/ {plan.period}
											</span>
										)}
									</div>
									<CardDescription className="mt-2 text-gray-600 dark:text-gray-300">
										{plan.description}
									</CardDescription>
								</CardHeader>

								{/* Features */}
								<CardContent>
									<ul className="space-y-3 mb-8">
										{plan.features.map((feature, featureIndex) => (
											<li key={feature} className="flex items-center">
												<Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
												<span className="text-gray-700 dark:text-gray-300">
													{feature}
												</span>
											</li>
										))}
									</ul>

									{/* CTA Button */}
									<Button
										className={`w-full py-3 text-lg font-medium rounded-xl transition-all ${
											plan.popular
												? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-md"
												: "dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600 hover:bg-gray-100"
										}`}
										variant={plan.popular ? "default" : "outline"}
										onClick={() => {
											if (plan.name === "Événement Régional") {
												const contactSection =
													document.getElementById("contact");
												contactSection?.scrollIntoView({ behavior: "smooth" });
											} else {
												alert(
													`Démarrage du plan ${plan.name} - Fonctionnalité de démonstration`,
												);
											}
										}}
									>
										{plan.name === "Événement Régional"
											? "Nous contacter"
											: "Commencer"}
									</Button>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
}
