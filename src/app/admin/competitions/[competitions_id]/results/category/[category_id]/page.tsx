"use client";

import React from "react";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import Link from "next/link";

import { Card } from "~/components/ui/card";
import ResultByCategory from "~/components/ResultByCategory";

import { api } from "convex/_generated/api";

export default function Page({ params }: { params: Promise<{ competitions_id: string; category_id: string }> }) {
	const { competitions_id, category_id } = React.use(params);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as any,
	});

	const category = useQuery(api.category.getCategory, {
		id: category_id as any,
	});

	const results = useQuery(api.results.categoryResults, {
		competitionId: competitions_id as any,
		categoryId: category_id as any,
	});

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.5 }}
			className="min-h-screen p-10 bg-gray-50 text-gray-900"
		>
			<h1 className="text-4xl font-bold mb-8 tracking-tight">
				Résultats de la catégorie : {category?.name}
			</h1>

			{!results ? (
				<p>Chargement des résultats...</p>
			) : results.length === 0 ? (
				<p>Aucun résultat trouvé</p>
			) : (
				<div>
					{results.map((result) => (
						<ResultByCategory key={result.gymnast._id} result={result} editable={true} />
					))}
				</div>
			)}

		</motion.div>
	);
}
