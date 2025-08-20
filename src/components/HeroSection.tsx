import { Button } from "./ui/button";
import { ImageWithFallback } from "~/components/ImageWithFallback";
import { Play, Star, Users, Award } from "lucide-react";

export function HeroSection() {
	return (
		<section className="bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20 lg:py-32">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid lg:grid-cols-2 gap-12 items-center">
					<div className="text-center lg:text-left">
						<div className="flex items-center justify-center lg:justify-start mb-6">
							<div className="flex items-center bg-blue-100 rounded-full px-3 py-1 text-sm">
								<Star className="w-4 h-4 text-yellow-500 mr-1" />
								<span className="text-blue-700">
									Solution professionnelle #1
								</span>
							</div>
						</div>

						<h1 className="text-4xl lg:text-6xl text-gray-900 mb-6 leading-tight">
							Notation de <span className="text-blue-600">gymnastique</span>{" "}
							simplifiée
						</h1>

						<p className="text-xl text-gray-600 mb-8 leading-relaxed">
							L'application de référence pour les juges et organisateurs de
							compétitions de gymnastique. Notation rapide, précise et conforme
							aux standards internationaux.
						</p>

						<div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
							<Button size="lg" className="px-8 py-4">
								Commencer maintenant
							</Button>
							<Button variant="outline" size="lg" className="px-8 py-4 group">
								<Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
								Voir la démo
							</Button>
						</div>

						<div className="flex items-center justify-center lg:justify-start space-x-8 text-sm text-gray-500">
							<div className="flex items-center">
								<Users className="w-4 h-4 mr-2" />
								<span>500+ juges</span>
							</div>
							<div className="flex items-center">
								<Award className="w-4 h-4 mr-2" />
								<span>1000+ compétitions</span>
							</div>
						</div>
					</div>

					<div className="relative">
						<div className="relative z-10">
							<ImageWithFallback
								src="https://images.unsplash.com/photo-1696875036596-6f72dd25eab5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW1uYXN0aWNzJTIwY29tcGV0aXRpb258ZW58MXx8fHwxNzU1NTg4MzcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
								alt="Compétition de gymnastique"
								className="w-full rounded-2xl shadow-2xl"
							/>
						</div>
						<div className="absolute -top-4 -right-4 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
						<div className="absolute -bottom-8 -left-4 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
					</div>
				</div>
			</div>
		</section>
	);
}
