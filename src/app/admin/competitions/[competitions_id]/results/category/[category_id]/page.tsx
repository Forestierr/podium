"use client";

import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { AlertTriangle, Check, Globe, RotateCcw } from "lucide-react";
import Link from "next/link";
import React from "react";
import { toast } from "sonner";

import ResultByCategory from "~/components/ResultByCategory";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Badge } from "~/components/ui/badge";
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

	const unvalidateCategoryResults = useMutation(
		api.results.unvalidateCategoryResults,
	);

	const publishCategoryResults = useMutation(
		api.results.publishCategoryResults,
	);

	const unpublishCategoryResults = useMutation(
		api.results.unpublishCategoryResults,
	);

	const validateResults = async () => {
		await validateCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
		toast.success("Résultats validés.");
	};

	const unvalidateResults = async () => {
		await unvalidateCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
		toast.info("Résultats invalidés.");
	};

	const publishResults = async () => {
		await publishCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
		toast.success("Résultats publiés.");
	};

	const unpublishResults = async () => {
		await unpublishCategoryResults({
			competitionId: competitions_id as Id<"competition">,
			categoryId: category_id as Id<"category">,
		});
		toast.info("Publication retirée.");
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
			className="min-h-screen p-4 md:p-10 text-foreground dark:text-foreground-dark"
		>
			<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
				<h1 className="text-2xl font-bold tracking-tight">
					Résultats : {category?.name}
				</h1>
				<div className="flex items-center gap-3">
					{!allResultsChecked ? (
						<Button
							className="py-2 px-6 rounded-xl shadow-sm"
							onClick={validateResults}
						>
							<Check className="w-4 h-4 mr-2" /> Valider
						</Button>
					) : !allResultsFinal ? (
						<div className="flex gap-2">
							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button
										variant="outline"
										size="sm"
										className="rounded-xl border-amber-200 text-amber-700 hover:bg-amber-50"
									>
										<RotateCcw className="w-4 h-4 mr-2" /> Invalider
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											Confirmer l'invalidation
										</AlertDialogTitle>
										<AlertDialogDescription>
											Cette action va retirer la validation de cette catégorie.
											Vous devrez la re-valider avant de pouvoir la publier.
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>Annuler</AlertDialogCancel>
										<AlertDialogAction onClick={unvalidateResults}>
											Confirmer
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>

							<Button
								className="bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-sm"
								onClick={publishResults}
							>
								<Globe className="w-4 h-4 mr-2" /> Publier
							</Button>
						</div>
					) : (
						<div className="flex items-center gap-4">
							<Badge className="bg-blue-100 text-blue-700 px-3 py-1 text-sm border-blue-200">
								<Globe className="w-3 h-3 mr-2" /> Publié
							</Badge>

							<AlertDialog>
								<AlertDialogTrigger asChild>
									<Button
										variant="ghost"
										size="sm"
										className="text-muted-foreground hover:text-destructive"
									>
										<RotateCcw className="w-4 h-4 mr-2" /> Retirer la
										publication
									</Button>
								</AlertDialogTrigger>
								<AlertDialogContent>
									<AlertDialogHeader>
										<AlertDialogTitle>
											Retirer de la publication ?
										</AlertDialogTitle>
										<AlertDialogDescription>
											Les résultats ne seront plus visibles pour le public, mais
											resteront validés pour l'administration.
										</AlertDialogDescription>
									</AlertDialogHeader>
									<AlertDialogFooter>
										<AlertDialogCancel>Annuler</AlertDialogCancel>
										<AlertDialogAction onClick={unpublishResults}>
											Confirmer
										</AlertDialogAction>
									</AlertDialogFooter>
								</AlertDialogContent>
							</AlertDialog>
						</div>
					)}
				</div>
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
