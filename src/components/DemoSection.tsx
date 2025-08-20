import { Button } from "./ui/button";
import { ImageWithFallback } from "~/components/ImageWithFallback";
import { CheckCircle } from "lucide-react";

const benefits = [
	"Interface intuitive et rapide à prendre en main",
	"Conformité aux règlements FIG officiels",
	"Support technique 24/7 pendant les compétitions",
	"Formation gratuite pour vos équipes de juges",
];

export function DemoSection() {
	return (
		<section id="demo" className="py-20 bg-white">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid lg:grid-cols-2 gap-12 items-center">
					<div className="order-2 lg:order-1">
						<h2 className="text-3xl lg:text-4xl text-gray-900 mb-6">
							Une interface pensée pour les juges
						</h2>
						<p className="text-xl text-gray-600 mb-8">
							Notre application a été développée en collaboration avec des juges
							internationaux pour offrir une expérience optimale lors des
							compétitions.
						</p>

						<ul className="space-y-4 mb-8">
							{benefits.map((benefit, index) => (
								<li key={index} className="flex items-start">
									<CheckCircle className="w-6 h-6 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
									<span className="text-gray-700">{benefit}</span>
								</li>
							))}
						</ul>

						<div className="flex flex-col sm:flex-row gap-4">
							<Button size="lg" className="px-8 py-4">
								Demander une démo
							</Button>
							<Button variant="outline" size="lg" className="px-8 py-4">
								Télécharger la brochure
							</Button>
						</div>
					</div>

					<div className="order-1 lg:order-2 relative">
						<div className="relative z-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-8 shadow-2xl">
							<ImageWithFallback
								src="https://images.unsplash.com/photo-1670852714979-f73d21652a83?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqdWRnZSUyMHNjb3JpbmclMjB0YWJsZXR8ZW58MXx8fHwxNzU1NTg4Mzc1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
								alt="Interface de l'application GymnScore"
								className="w-full rounded-xl shadow-lg"
							/>
						</div>
						<div className="absolute -top-4 -left-4 w-full h-full bg-blue-600 rounded-2xl -z-10"></div>
					</div>
				</div>
			</div>
		</section>
	);
}
