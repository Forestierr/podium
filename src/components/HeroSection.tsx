import { motion } from "framer-motion";
import { Award, Play, Star, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { ImageWithFallback } from "./ImageWithFallback";
import { Button } from "./ui/button";

export function HeroSection() {
	const router = useRouter();
	return (
		<section className="bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 py-20 lg:py-32 relative overflow-hidden">
			{/* Subtile pulsed background */}
			<div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-blue-200 dark:bg-blue-900 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 animate-pulse-slow" />
			<div className="absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-purple-200 dark:bg-purple-900 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 animate-pulse-slow" />

			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
				<div className="grid lg:grid-cols-2 gap-12 items-center">
					{/* Texte Hero */}
					<motion.div
						className="text-center lg:text-left"
						initial={{ opacity: 0, x: -50 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 1 }}
					>
						<motion.div
							className="flex items-center justify-center lg:justify-start mb-6"
							initial={{ opacity: 0, y: -20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 1, delay: 0.3 }}
						>
							<div className="flex items-center bg-blue-100 dark:bg-blue-900/30 rounded-full px-3 py-1 text-sm">
								<Star className="w-4 h-4 text-yellow-500 mr-1 animate-pulse" />
								<span className="text-blue-700 dark:text-blue-300 font-medium">
									Solution professionnelle #1
								</span>
							</div>
						</motion.div>

						<motion.h1
							className="text-4xl lg:text-6xl text-foreground mb-6 leading-tight font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 animate-text"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 1, delay: 0.5 }}
						>
							Notation de <span className="text-primary">gymnastique</span>{" "}
							simplifiée
						</motion.h1>

						<motion.p
							className="text-xl text-muted-foreground mb-8 leading-relaxed"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 1, delay: 0.7 }}
						>
							L'application de référence pour les juges et organisateurs de
							compétitions de gymnastique. Notation rapide, précise et conforme
							aux standards internationaux.
						</motion.p>

						<motion.div
							className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 1, delay: 0.9 }}
						>
							<Button
								size="lg"
								className="px-8 py-4 bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg transform hover:scale-105 transition-transform"
								onClick={() => router.push("/competition")}
							>
								Voir les compétitions
							</Button>
							<Button
								variant="outline"
								size="lg"
								className="px-8 py-4 group hover:scale-105 transition-transform"
								onClick={() => {
									const demoSection = document.getElementById("demo");
									demoSection?.scrollIntoView({ behavior: "smooth" });
								}}
							>
								<Play className="w-5 h-5 mr-2 group-hover:scale-125 transition-transform" />
								Voir la présentation
							</Button>
						</motion.div>

						<motion.div
							className="flex items-center justify-center lg:justify-start space-x-8 text-sm text-muted-foreground"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 1, delay: 1.1 }}
						>
							<div className="flex items-center">
								<Users className="w-4 h-4 mr-2 animate-bounce-slow" />
								<span>500+ juges</span>
							</div>
							<div className="flex items-center">
								<Award className="w-4 h-4 mr-2 animate-bounce-slow" />
								<span>1000+ compétitions</span>
							</div>
						</motion.div>
					</motion.div>

					{/* Image Hero */}
					<motion.div
						className="relative"
						initial={{ opacity: 0, x: 50 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 1 }}
					>
						<div className="relative z-10">
							<ImageWithFallback
								src="photo-note.webp"
								alt="Compétition de gymnastique"
								className="w-full rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-500"
							/>
							{/*OLD IMAGE : https://images.unsplash.com/photo-1696875036596-6f72dd25eab5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW1uYXN0aWNzJTIwY29tcGV0aXRpb258ZW58MXx8fHwxNzU1NTg4MzcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral */}
						</div>
					</motion.div>
				</div>
			</div>
		</section>
	);
}
