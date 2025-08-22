import { CheckCircle } from "lucide-react";
import { motion } from "motion/react";
import { ImageWithFallback } from "./ui/ImageWithFallback";
import { Button } from "./ui/button";

const benefits = [
	"Interface intuitive et rapide à prendre en main",
	"Conformité aux règlements GymVaud officiels",
	"Support technique 24/7 pendant les compétitions",
	"Formation gratuite pour vos équipes de juges",
];

export function DemoSection() {
	return (
		<section id="demo" className="py-20 bg-gradient-to-b from-gray-50 to-white">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid lg:grid-cols-2 gap-12 items-center">
					{/* Texte */}
					<div className="order-2 lg:order-1">
						<span className="inline-block text-sm font-semibold tracking-wide text-blue-600 uppercase mb-3">
							Pour les juges
						</span>
						<h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
							Une interface pensée pour la performance
						</h2>
						<p className="text-lg text-gray-600 mb-8">
							Développée en collaboration avec des juges, notre application
							offre rapidité, précision et une expérience optimale lors des
							compétitions de gymnastique.
						</p>

						<ul className="space-y-4 mb-8">
							{benefits.map((benefit, index) => (
								<li key={benefit} className="flex items-start">
									<CheckCircle className="w-6 h-6 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
									<span className="text-gray-700">{benefit}</span>
								</li>
							))}
						</ul>

						<div className="flex flex-col sm:flex-row gap-4">
							<Button
								size="lg"
								className="px-8 py-4 transition-transform hover:scale-105"
								onClick={() => {
									const contactSection = document.getElementById("contact");
									contactSection?.scrollIntoView({ behavior: "smooth" });
								}}
							>
								Demander une démo
							</Button>
							<Button
								variant="outline"
								size="lg"
								className="px-8 py-4 transition-colors hover:bg-blue-50 hover:border-blue-500"
								onClick={() =>
									alert(
										"Téléchargement de la brochure - Fonctionnalité de démonstration",
									)
								}
							>
								Télécharger la brochure
							</Button>
						</div>
					</div>

					{/* Image */}
					<div className="order-1 lg:order-2 relative">
						<motion.div
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.6 }}
							whileHover={{ scale: 1.02 }}
							className="relative z-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-8 shadow-2xl"
						>
							<ImageWithFallback
								src="https://images.unsplash.com/photo-1670852714979-f73d21652a83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqdWRnZSUyMHNjb3JpbmclMjB0YWJsZXR8ZW58MXx8fHwxNzU1NTg4Mzc1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
								alt="Interface de l'application GymnScore"
								className="w-full rounded-xl shadow-lg"
							/>
						</motion.div>
						<div className="absolute -top-4 -left-4 w-full h-full bg-blue-600 rounded-2xl -z-10" />
					</div>
				</div>
			</div>
		</section>
	);
}
