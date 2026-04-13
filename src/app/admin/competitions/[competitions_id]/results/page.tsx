"use client";

import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function Page({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);
	const competitionId = competitions_id as Id<"competition">;

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId,
	});

	const results = useQuery(api.results.listResults, {
		competitionId,
	});

	const generateResults = useMutation(api.results.generateResults);

	const handleGenerateResults = async () => {
		try {
			await generateResults({ competitionId });
			toast.success("Résultats générés par catégorie.");
		} catch (error) {
			console.error(error);
			toast.error("Erreur lors de la génération des résultats.");
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.5 }}
			className="min-h-screen p-10 text-foreground dark:text-foreground-dark"
		>
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
				<h1 className="text-4xl font-bold tracking-tight">
					Résultats : {competition?.name}
				</h1>
				<Button onClick={handleGenerateResults}>
					<RefreshCw className="mr-2 h-4 w-4" /> Générer/Actualiser les
					catégories
				</Button>
			</div>

			{!results ? (
				<p>Chargement des résultats...</p>
			) : results.length === 0 ? (
				<div className="text-center py-20 border-2 border-dashed rounded-xl">
					<p className="text-muted-foreground mb-4">
						Aucun résultat trouvé pour cette compétition.
					</p>
					<Button onClick={handleGenerateResults} variant="outline">
						Générer les catégories de résultats
					</Button>
				</div>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{results.map((result) => (
						<Link
							key={result._id}
							href={`/admin/competitions/${competitions_id}/results/category/${result.categoryId}`}
						>
							<Card className="rounded-xl shadow-sm p-5 hover:shadow-md transition-all cursor-pointer border-border hover:border-primary/50 group">
								<div className="flex justify-between items-start mb-4">
									<span className="font-bold text-lg group-hover:text-primary transition-colors">
										{result.category?.name}
									</span>
									<div className="flex flex-col items-end gap-1">
										<div
											className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
												result.checked
													? "bg-green-100 text-green-700"
													: "bg-red-100 text-red-700"
											}`}
										>
											{result.checked ? "Vérifié" : "Non vérifié"}
										</div>
										<div
											className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
												result.final
													? "bg-blue-100 text-blue-700"
													: "bg-gray-100 text-gray-700"
											}`}
										>
											{result.final ? "Publié" : "En ligne"}
										</div>
									</div>
								</div>
								<div className="text-sm text-muted-foreground">
									Cliquez pour voir le classement détaillé
								</div>
							</Card>
						</Link>
					))}
				</div>
			)}
		</motion.div>
	);
}
