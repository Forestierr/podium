"use client";

import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import Link from "next/link";
import React from "react";

import { Card } from "~/components/ui/card";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function Page({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	const results = useQuery(api.results.results, {
		competitionId: competitions_id as Id<"competition">,
	});

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.5 }}
			className="min-h-screen p-10 text-foreground dark:text-foreground-dark"
		>
			<h1 className="text-4xl font-bold mb-8 tracking-tight">
				Résultats de la compétition : {competition?.name}
			</h1>

			{!results ? (
				<p>Chargement des résultats...</p>
			) : results.length === 0 ? (
				<p>Aucun résultat trouvé</p>
			) : (
				<div>
					{results.map((result) => (
						<Link
							key={result._id}
							href={`/admin/competitions/${competitions_id}/results/category/${result.category?._id}`}
						>
							<Card className="rounded shadow p-4 mb-4 hover:shadow-lg transition-shadow cursor-pointer bg-accent">
								<div className="flex justify-between items-center">
									{result.category?.name}
									<div className="flex flex-col items-end">
										<div
											className={`text-sm ${result.checked ? "text-green-500" : "text-red-500"}`}
										>
											{result.checked ? "Vérifié" : "Non vérifié"}
										</div>
										<div
											className={`text-sm ${result.final ? "text-blue-500" : "text-gray-500"}`}
										>
											{result.final ? "Publié" : "Non publié"}
										</div>
									</div>
								</div>
							</Card>
						</Link>
					))}
				</div>
			)}
		</motion.div>
	);
}
