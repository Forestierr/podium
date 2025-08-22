import { ChevronDown, ChevronUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const faqs = [
	{
		question:
			"Comment Podium assure-t-il la conformité aux règlements GymVaud ?",
		answer:
			"Podium est développé en étroite collaboration avec des juges et suit scrupuleusement les dernières versions des codes de pointage GymVaud. Nos algorithmes de calcul sont régulièrement mis à jour pour rester conformes aux évolutions réglementaires.",
	},
	{
		question: "L'application fonctionne-t-elle hors ligne ?",
		answer:
			"Oui, Podium fonctionne entièrement hors ligne pendant les compétitions. Les données sont synchronisées automatiquement dès que la connexion internet est rétablie, garantissant ainsi aucune interruption pendant les événements.",
	},
	{
		question: "Combien de juges peuvent utiliser l'application simultanément ?",
		answer:
			"Il n'y a pas de limite au nombre de juges pouvant utiliser Podium simultanément. Notre architecture est conçue pour supporter des compétitions de toute taille, des clubs locaux aux championnats internationaux.",
	},
	{
		question: "Quelle formation est nécessaire pour utiliser Podium ?",
		answer:
			"Podium est conçu pour être intuitif. Une formation de 30 minutes suffit généralement pour maîtriser l'application. Nous proposons également des sessions de formation personnalisées et un support technique 24/7 pendant les compétitions.",
	},
	{
		question: "Les données sont-elles sécurisées ?",
		answer:
			"Absolument. Toutes les données sont chiffrées et sauvegardées automatiquement. Nous utilisons des serveurs sécurisés et respectons les normes RGPD. Vos données de compétition restent privées et sous votre contrôle.",
	},
	{
		question: "Puis-je importer des données depuis d'autres systèmes ?",
		answer:
			"Oui, Podium supporte l'import de données depuis les formats les plus courants (Excel, CSV, XML). Notre équipe peut également vous aider à migrer depuis d'autres systèmes de notation.",
	},
	{
		question: "Quel support technique proposez-vous ?",
		answer:
			"Nous offrons un support par email pour tous les plans, un support prioritaire 24/7 pour le plan Pro, et un support dédié avec SLA garanti pour les plans Enterprise. Notre équipe technique est composée d'experts en gymnastique.",
	},
];

export function FAQSection() {
	const [openIndex, setOpenIndex] = useState<number | null>(null);

	const toggleFAQ = (index: number) => {
		setOpenIndex(openIndex === index ? null : index);
	};

	return (
		<section id="faq" className="py-20 bg-gradient-to-b from-white to-gray-50">
			<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
				{/* Header */}
				<div className="text-center mb-16">
					<span className="inline-block text-sm font-semibold tracking-wide text-blue-600 uppercase mb-3">
						Questions fréquentes
					</span>
					<h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
						Vous avez des questions ?
					</h2>
					<p className="text-lg text-gray-600 max-w-2xl mx-auto">
						Trouvez les réponses aux questions les plus fréquemment posées sur
						Podium. Si vous ne trouvez pas votre réponse, n'hésitez pas à nous
						contacter.
					</p>
				</div>

				{/* FAQ Items */}
				<div className="space-y-4">
					{faqs.map((faq, index) => (
						<motion.div
							key={faq.question}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.1 }}
							className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
						>
							<button
								type="button"
								onClick={() => toggleFAQ(index)}
								className="w-full text-left p-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset rounded-2xl"
							>
								<div className="flex justify-between items-center">
									<h3 className="text-lg font-semibold text-gray-900 pr-8">
										{faq.question}
									</h3>
									<div className="flex-shrink-0">
										{openIndex === index ? (
											<ChevronUp className="w-5 h-5 text-blue-600" />
										) : (
											<ChevronDown className="w-5 h-5 text-gray-400" />
										)}
									</div>
								</div>
							</button>

							<AnimatePresence>
								{openIndex === index && (
									<motion.div
										initial={{ height: 0, opacity: 0 }}
										animate={{ height: "auto", opacity: 1 }}
										exit={{ height: 0, opacity: 0 }}
										transition={{ duration: 0.3 }}
										className="overflow-hidden"
									>
										<div className="px-6 pb-6 text-gray-600 leading-relaxed">
											{faq.answer}
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</motion.div>
					))}
				</div>

				{/* CTA */}
				<div className="text-center mt-12">
					<p className="text-gray-600 mb-4">Vous avez d'autres questions ?</p>
					<button
						type="button"
						onClick={() => {
							const contactSection = document.getElementById("contact");
							contactSection?.scrollIntoView({ behavior: "smooth" });
						}}
						className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors"
					>
						Contactez-nous
					</button>
				</div>
			</div>
		</section>
	);
}
