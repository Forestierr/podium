"use client";

import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Header } from "~/components/Header";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

// Exemple de données mock
const mockCompetitions = [
	{
		id: "1",
		name: "Championnat régional",
		date: "2025-09-15",
		location: "Lausanne",
	},
	{ id: "2", name: "Coupe nationale", date: "2025-10-01", location: "Genève" },
	{
		id: "3",
		name: "Tournoi international",
		date: "2025-11-05",
		location: "Zurich",
	},
];

export default function AdminCompetitionsPage() {
	const router = useRouter();

	const handleSelectCompetition = (competitionId: string) => {
		router.push(`/admin/competitions/${competitionId}/`);
	};

	const handleCreateCompetition = () => {
		router.push("/admin/competitions/new/");
	};

	const competitions = useQuery(api.competitions.listCompetitions);

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.6 }}
			className="space-y-12"
		>
			<Header />
			<h1 className="text-4xl font-extrabold text-gray-900 text-center">
				Sélectionnez une compétition
			</h1>
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
				{competitions === undefined ? (
					<p className="col-span-full text-center text-gray-600">
						Chargement des compétitions...
					</p>
				) : competitions.length === 0 ? (
					<p className="col-span-full text-center text-gray-600">
						Aucune compétition trouvée.
					</p>
				) : (
					competitions.map((competition, i) => (
						<motion.div
							key={competition._id}
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.1 }}
						>
							<Card
								className="cursor-pointer rounded-2xl shadow-2xl hover:shadow-purple-300/50 transition-transform transform hover:-translate-y-2 bg-gradient-to-br from-purple-500 to-purple-700 text-white"
								onClick={() => handleSelectCompetition(competition._id)}
							>
								<CardHeader className="p-6">
									<CardTitle className="text-xl font-bold">
										{competition.name}
									</CardTitle>
								</CardHeader>
								<CardContent className="p-6 space-y-2">
									<p className="text-purple-100 font-medium">
										📅{" "}
										{new Date(competition.startDate).toLocaleDateString(
											"fr-FR",
											{
												weekday: "long",
												year: "numeric",
												month: "long",
												day: "numeric",
											},
										)}
									</p>
									<p className="text-purple-100 font-medium">
										📍 {competition.location}
									</p>
								</CardContent>
							</Card>
						</motion.div>
					))
				)}
			</div>

			{/* Create competition */}
			<div className="flex justify-center mt-12">
				<motion.button
					onClick={handleCreateCompetition}
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					className="flex items-center space-x-3 bg-purple-300 text-purple-900 font-bold px-8 py-4 rounded-2xl shadow-lg hover:bg-purple-400 transition-colors"
				>
					<Plus className="w-6 h-6" />
					<span>Créer une compétition</span>
				</motion.button>
			</div>
		</motion.div>
	);
}
