import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Badge } from "~/components/ui/badge";
import { Check } from "lucide-react";

const plans = [
	{
		name: "Essai",
		price: "Gratuit",
		period: "30 jours",
		description: "Parfait pour tester l'application",
		features: [
			"Jusqu'à 3 compétitions",
			"Support par email",
			"Toutes les fonctionnalités de base",
			"Export des résultats",
		],
		popular: false,
	},
	{
		name: "Pro",
		price: "49€",
		period: "par mois",
		description: "Pour les clubs et fédérations",
		features: [
			"Compétitions illimitées",
			"Support prioritaire 24/7",
			"Formation en ligne incluse",
			"Statistiques avancées",
			"Multi-utilisateurs",
			"Sauvegarde cloud",
		],
		popular: true,
	},
	{
		name: "Enterprise",
		price: "Sur devis",
		period: "contact requis",
		description: "Pour les grandes fédérations",
		features: [
			"Tout du plan Pro",
			"Installation sur site",
			"Formation personnalisée",
			"API personnalisée",
			"Support dédié",
			"SLA garanti",
		],
		popular: false,
	},
];

export function PricingSection() {
	return (
		<section id="prix" className="py-20 bg-gray-50">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="text-center mb-16">
					<h2 className="text-3xl lg:text-4xl text-gray-900 mb-4">
						Tarifs transparents
					</h2>
					<p className="text-xl text-gray-600 max-w-3xl mx-auto">
						Choisissez l'offre qui correspond à vos besoins. Tous nos plans
						incluent les mises à jour et le support technique.
					</p>
				</div>

				<div className="grid md:grid-cols-3 gap-8">
					{plans.map((plan, index) => (
						<Card
							key={index}
							className={`relative bg-white ${plan.popular ? "ring-2 ring-blue-600 shadow-lg scale-105" : ""}`}
						>
							{plan.popular && (
								<Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-600">
									Plus populaire
								</Badge>
							)}
							<CardHeader className="text-center pb-8">
								<CardTitle className="text-2xl">{plan.name}</CardTitle>
								<div className="mt-4">
									<span className="text-4xl font-bold text-gray-900">
										{plan.price}
									</span>
									{plan.period && (
										<span className="text-gray-600 ml-2">/ {plan.period}</span>
									)}
								</div>
								<CardDescription className="mt-2">
									{plan.description}
								</CardDescription>
							</CardHeader>
							<CardContent>
								<ul className="space-y-3 mb-8">
									{plan.features.map((feature, featureIndex) => (
										<li key={featureIndex} className="flex items-center">
											<Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
											<span className="text-gray-700">{feature}</span>
										</li>
									))}
								</ul>
								<Button
									className={`w-full ${plan.popular ? "bg-blue-600 hover:bg-blue-700" : ""}`}
									variant={plan.popular ? "default" : "outline"}
								>
									{plan.name === "Enterprise" ? "Nous contacter" : "Commencer"}
								</Button>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
