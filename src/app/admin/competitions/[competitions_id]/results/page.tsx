"use client";

import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Check, CheckCircle2, Globe, RefreshCw, Send } from "lucide-react";
import Link from "next/link";
import React, { useMemo } from "react";
import { toast } from "sonner";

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
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";
import { ExportPDFButton } from "./ExportPDFButton";
import { ExportPDFByGenderButton } from "./ExportPDFByGenderButton";
import { ResultRemoteControl } from "./ResultRemoteControl";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";

type ResultWithStats = Doc<"result"> & {
	category: Doc<"category"> | null;
	stats: {
		totalGymnasts: number;
		fullyScoredGymnasts: number;
	};
};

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
	}) as ResultWithStats[] | undefined;

	const generateResults = useMutation(api.results.generateResults);
	const batchValidate = useMutation(api.results.batchValidateResults);
	const batchPublish = useMutation(api.results.batchPublishResults);

	const handleGenerateResults = async () => {
		try {
			await generateResults({ competitionId });
			toast.success("Résultats générés par catégorie.");
		} catch (error) {
			console.error(error);
			toast.error("Erreur lors de la génération des résultats.");
		}
	};

	const readyToValidate = useMemo(() => {
		if (!results) return [];
		return results
			.filter(
				(r) =>
					!r.checked &&
					r.stats.totalGymnasts > 0 &&
					r.stats.fullyScoredGymnasts === r.stats.totalGymnasts,
			)
			.map((r) => r.categoryId);
	}, [results]);

	const readyToPublish = useMemo(() => {
		if (!results) return [];
		return results
			.filter((r) => r.checked && !r.final)
			.map((r) => r.categoryId);
	}, [results]);

	const handleBatchValidate = async () => {
		if (readyToValidate.length === 0) return;
		try {
			await batchValidate({ competitionId, categoryIds: readyToValidate });
			toast.success(`${readyToValidate.length} catégories validées.`);
		} catch (error) {
			toast.error("Erreur lors de la validation groupée.");
		}
	};

	const handleBatchPublish = async () => {
		if (readyToPublish.length === 0) return;
		try {
			await batchPublish({ competitionId, categoryIds: readyToPublish });
			toast.success(`${readyToPublish.length} catégories publiées.`);
		} catch (error) {
			toast.error("Erreur lors de la publication groupée.");
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.5 }}
			className="min-h-screen p-4 md:p-8 text-foreground dark:text-foreground-dark"
		>
			<div className="flex flex-col gap-6 mb-8">
				<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
					<h1 className="text-2xl font-bold tracking-tight">
						Résultats : {competition?.name}
					</h1>
					<div className="flex flex-wrap items-center gap-2">
						<ExportPDFByGenderButton competitionId={competitionId} />
						<ExportPDFButton competitionId={competitionId} />
						<Button size="sm" onClick={handleGenerateResults}>
							<RefreshCw className="mr-2 h-4 w-4" /> Générer/Actualiser
						</Button>
					</div>
				</div>

				<ResultRemoteControl competitionId={competitionId} />

				{results && results.length > 0 && (
					<div className="flex flex-wrap gap-3 bg-muted/30 p-4 rounded-2xl border border-dashed">
						<div className="w-full text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
							Actions groupées
						</div>
						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									disabled={readyToValidate.length === 0}
									className="bg-background"
								>
									<CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
									Valider tout ce qui est prêt ({readyToValidate.length})
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Confirmer la validation</AlertDialogTitle>
									<AlertDialogDescription>
										Voulez-vous valider les résultats pour{" "}
										{readyToValidate.length} catégories dont la saisie est
										terminée ?
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Annuler</AlertDialogCancel>
									<AlertDialogAction onClick={handleBatchValidate}>
										Valider
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>

						<AlertDialog>
							<AlertDialogTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									disabled={readyToPublish.length === 0}
									className="bg-background"
								>
									<Send className="mr-2 h-4 w-4 text-blue-500" />
									Publier tout ce qui est validé ({readyToPublish.length})
								</Button>
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Confirmer la publication</AlertDialogTitle>
									<AlertDialogDescription>
										Voulez-vous publier les résultats pour{" "}
										{readyToPublish.length} catégories validées ? Ces résultats
										seront visibles par le public.
									</AlertDialogDescription>
								</AlertDialogHeader>
								<AlertDialogFooter>
									<AlertDialogCancel>Annuler</AlertDialogCancel>
									<AlertDialogAction onClick={handleBatchPublish}>
										Publier
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</div>
				)}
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
					{results.map((result: ResultWithStats) => {
						const stats = result.stats || {
							totalGymnasts: 0,
							fullyScoredGymnasts: 0,
						};
						const progressValue =
							stats.totalGymnasts > 0
								? (stats.fullyScoredGymnasts / stats.totalGymnasts) * 100
								: 0;

						return (
							<Link
								key={result._id}
								href={`/admin/competitions/${competitions_id}/results/category/${result.categoryId}`}
							>
								<Card className="rounded-xl shadow-sm p-5 hover:shadow-md transition-all cursor-pointer border-border hover:border-primary/50 group flex flex-col h-full">
									<div className="flex justify-between items-start mb-4">
										<span className="font-bold text-lg group-hover:text-primary transition-colors">
											{result.category?.name}
										</span>
										<div className="flex flex-col items-end gap-1.5">
											<div
												className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full flex items-center gap-1 ${
													result.checked
														? "bg-green-100 text-green-700"
														: "bg-amber-100 text-amber-700"
												}`}
											>
												<Check className="w-3 h-3" />
												{result.checked ? "Validé" : "À vérifier"}
											</div>
											<div
												className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full flex items-center gap-1 ${
													result.final
														? "bg-blue-100 text-blue-700"
														: "bg-slate-100 text-slate-500"
												}`}
											>
												<Globe className="w-3 h-3" />
												{result.final ? "Publié" : "Brouillon"}
											</div>
										</div>
									</div>

									<div className="mt-auto space-y-3">
										<div className="flex justify-between text-xs font-medium">
											<span className="text-muted-foreground">
												Progression des notes
											</span>
											<span>
												{stats.fullyScoredGymnasts} / {stats.totalGymnasts}
											</span>
										</div>
										<Progress value={progressValue} className="h-2" />
										<p className="text-[10px] text-muted-foreground italic text-right">
											Cliquez pour voir le classement détaillé
										</p>
									</div>
								</Card>
							</Link>
						);
					})}
				</div>
			)}
		</motion.div>
	);
}
