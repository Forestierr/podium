"use client";

import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import Link from "next/link";
import React from "react";

import ResultByCategory from "~/components/ResultByCategory";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function Page({
	params,
}: { params: Promise<{ competitions_id: string; category_id: string }> }) {
	const { competitions_id, category_id } = React.use(params);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	const category = useQuery(api.category.getCategory, {
		id: category_id as Id<"category">,
	});

	const results = useQuery(api.results.categoryResults, {
		competitionId: competitions_id as Id<"competition">,
		categoryId: category_id as Id<"category">,
	});

	const validateCategoryResults = useMutation(
		api.results.validateCategoryResults,
	);

	const validateResults = async () => {
		await validateCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
	};

	const publishCategoryResults = useMutation(
		api.results.publishCategoryResults,
	);

	const publishResults = async () => {
		await publishCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
	};

	const resultsByCategory = useQuery(api.results.getResultByCategory, {
		competitionId: competitions_id as Id<"competition">,
		categoryId: category_id as Id<"category">,
	});

	const allResultsChecked = resultsByCategory?.every(
		(result) => result.checked,
	);
	const allResultsFinal = resultsByCategory?.every((result) => result.final);

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.5 }}
			className="min-h-screen p-10 text-foreground dark:text-foreground-dark"
		>
			<div className="flex justify-between items-center mb-4">
				<h1 className="text-4xl font-bold mb-8 tracking-tight">
					Résultats de la catégorie : {category?.name}
				</h1>
				{!allResultsChecked ? (
					<Button
						className="bg-blue-500 text-white py-2 px-4 rounded"
						onClick={validateResults}
					>
						Valider
					</Button>
				) : !allResultsFinal ? (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1, scale: 1.05 }}
						transition={{ duration: 1 }}
					>
						<Button
							className="bg-green-500 text-white py-2 px-4 rounded"
							onClick={publishResults}
						>
							Publier
						</Button>
					</motion.div>
				) : null}
			</div>

			{!results ? (
				<p>Chargement des résultats...</p>
			) : results.length === 0 ? (
				<p>Aucun résultat trouvé</p>
			) : (
				<div>
					{results.map((result) => (
						<ResultByCategory
							key={result._id}
							result={result}
							editable={true}
						/>
					))}
				</div>
			)}
		</motion.div>
	);
}
