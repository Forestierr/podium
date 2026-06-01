import {
	BarChart3,
	Calculator,
	Clock,
	ListChecks,
	PlayCircle,
	Shield,
	Smartphone,
	Trophy,
	Users,
} from "lucide-react";
import { motion } from "motion/react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "./ui/card";

const features = [
	{
		icon: Calculator,
		title: "Calcul automatique",
		description:
			"Calculs instantanés des notes selon les règlements FSG et GymVaud. Réduction des erreurs humaines et gain de temps précieux.",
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
			"Gestion simplifiée des juges par agrès. Besoin uniquement d'une connexion Internet.",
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

const steps = [
	{
		icon: PlayCircle,
		title: "1. Créez votre compétition",
		description:
			"Configurez vos agrès, juges et participants en quelques clics via une interface intuitive.",
	},
	{
		icon: ListChecks,
		title: "2. Notez en temps réel",
		description:
			"Chaque juge saisit ses notes depuis sa tablette ou son smartphone, synchronisé instantanément.",
	},
	{
		icon: Trophy,
		title: "3. Publiez les résultats",
		description:
			"Les scores sont automatiquement calculés, classés et exportables pour affichage ou archivage.",
	},
];

export function FeaturesSection() {
	return (
		<div className="relative">
			{/* Features section */}
			<section
				id="features"
				className="py-20 bg-gradient-to-b from-gray-50 via-white to-gray-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 relative"
			>
				<div className="absolute inset-0 bg-grid-gray-100/50 dark:bg-grid-slate-700/20 [mask-image:linear-gradient(to_bottom,white,transparent)] pointer-events-none" />

				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
					<div className="text-center mb-16">
						<span className="inline-block text-sm font-semibold tracking-wide text-primary uppercase mb-3">
							Pourquoi nous choisir ?
						</span>
						<h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
							Fonctionnalités puissantes
						</h2>
						<p className="text-lg text-muted-foreground max-w-3xl mx-auto">
							Découvrez tous les outils nécessaires pour organiser et gérer vos
							compétitions de gymnastique avec efficacité et précision.
						</p>
					</div>

					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
						{features.map((feature, index) => (
							<motion.div
								key={feature.title}
								initial={{ opacity: 0, y: 40 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.6, delay: index * 0.15 }}
							>
								<Card className="bg-card/80 backdrop-blur-sm border-border rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-2 transform transition-all duration-300 h-full">
									<CardHeader>
										<div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-xl flex items-center justify-center mb-5 shadow-md">
											<feature.icon className="w-7 h-7 text-white" />
										</div>
										<CardTitle className="text-xl font-semibold text-card-foreground">
											{feature.title}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<CardDescription className="text-muted-foreground leading-relaxed">
											{feature.description}
										</CardDescription>
									</CardContent>
								</Card>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* FAQ section */}
			<section id="comment-ca-marche" className="py-20 bg-background relative">
				<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<span className="inline-block text-sm font-semibold tracking-wide text-primary uppercase mb-3">
							Simple et efficace
						</span>
						<h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
							Comment ça marche ?
						</h2>
						<p className="text-lg text-muted-foreground max-w-2xl mx-auto">
							En seulement trois étapes, vous pouvez gérer une compétition
							complète, de la préparation à la remise des prix.
						</p>
					</div>

					<div className="grid md:grid-cols-3 gap-10">
						{steps.map((step, index) => (
							<motion.div
								key={step.title}
								initial={{ opacity: 0, y: 40 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.6, delay: index * 0.2 }}
								className="flex flex-col items-center text-center"
							>
								<div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-2xl flex items-center justify-center mb-6 shadow-md">
									<step.icon className="w-8 h-8 text-white" />
								</div>
								<h3 className="text-xl font-semibold text-foreground mb-3">
									{step.title}
								</h3>
								<p className="text-muted-foreground">{step.description}</p>
							</motion.div>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
