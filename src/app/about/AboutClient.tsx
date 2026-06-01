"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Target, Users, Zap } from "lucide-react";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export default function AboutClient() {
	const features = [
		{
			title: "Notation Digitale",
			description:
				"Fini les feuilles de papier. Saisie instantanée des notes par les juges sur tablette ou smartphone.",
			icon: Zap,
		},
		{
			title: "Live Spectateurs",
			description:
				"Les résultats sont diffusés en temps réel sur les écrans du public et les smartphones des parents.",
			icon: Users,
		},
		{
			title: "Calculs Automatiques",
			description:
				"Moyennes, totaux et classements générés instantanément sans risque d'erreur humaine.",
			icon: Target,
		},
		{
			title: "Sécurité & Fiabilité",
			description:
				"Sauvegarde continue des données et mode hors-ligne pour parer à toute coupure réseau.",
			icon: ShieldCheck,
		},
	];

	return (
		<div className="flex flex-col min-h-screen">
			<Header />
			<main className="flex-1">
				<section className="py-20 bg-primary/5">
					<div className="container mx-auto px-4 text-center">
						<motion.h1
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							className="text-4xl md:text-6xl font-bold mb-6 text-foreground"
						>
							L'avenir de la gymnastique est numérique
						</motion.h1>
						<motion.p
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
							className="text-xl text-muted-foreground max-w-3xl mx-auto"
						>
							Podium transforme la gestion des compétitions de gymnastique pour
							offrir une expérience fluide aux organisateurs, juges et
							spectateurs.
						</motion.p>
					</div>
				</section>

				<section className="py-20">
					<div className="container mx-auto px-4">
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
							{features.map((feature, i) => (
								<motion.div
									key={feature.title}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: i * 0.1 }}
								>
									<Card className="h-full border-none shadow-sm bg-card hover:shadow-md transition-shadow">
										<CardHeader>
											<div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
												<feature.icon className="h-6 w-6 text-primary" />
											</div>
											<CardTitle className="text-xl font-bold">
												{feature.title}
											</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-muted-foreground">
												{feature.description}
											</p>
										</CardContent>
									</Card>
								</motion.div>
							))}
						</div>
					</div>
				</section>
			</main>
			<Footer />
		</div>
	);
}
