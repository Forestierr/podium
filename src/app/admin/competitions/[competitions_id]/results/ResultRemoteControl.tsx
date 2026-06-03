"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import {
	ChevronLeft,
	ChevronRight,
	Globe,
	Monitor,
	Play,
	RotateCcw,
	Tv,
} from "lucide-react";
import React, { useState } from "react";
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
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

interface RemoteControlProps {
	competitionId: Id<"competition">;
}

export function ResultRemoteControl({ competitionId }: RemoteControlProps) {
	const [selectedCategory, setSelectedCategory] = useState<string>("");
	const [mode, setMode] = useState<string>("podium");
	const [isConfirmOpen, setIsConfirmOpen] = useState(false);

	const control = useQuery(api.display_control.getDisplayControl, {
		competitionId,
	});
	const results = useQuery(api.results.listResults, { competitionId });
	const athletesCount = useQuery(
		api.results.categoryResults,
		control?.categoryId
			? { competitionId, categoryId: control.categoryId }
			: "skip",
	)?.length;

	const updateControl = useMutation(api.display_control.updateDisplayControl);
	const publishResults = useMutation(api.results.publishCategoryResults);

	const handlePush = async () => {
		if (!selectedCategory) {
			toast.error("Veuillez sélectionner une catégorie");
			return;
		}

		const selectedResult = results?.find(
			(r) => r.categoryId === selectedCategory,
		);
		if (selectedResult && !selectedResult.checked) {
			setIsConfirmOpen(true);
			return;
		}

		await performPush();
	};

	const performPush = async () => {
		try {
			await updateControl({
				competitionId,
				view: "results",
				categoryId: selectedCategory as Id<"category">,
				mode,
				revealIndex: 0,
				theme: control?.theme || "dark",
				scale: control?.scale || 1,
				showHeader: control?.showHeader ?? true,
			});
			toast.success("Affichage TV activé");
			setIsConfirmOpen(false);
		} catch (error) {
			toast.error("Erreur");
		}
	};

	const handleReveal = async (delta: number) => {
		if (!control || control.view !== "results") return;
		const currentIndex = control.revealIndex ?? 0;
		const nextIndex = Math.max(0, currentIndex + delta);

		if (athletesCount && nextIndex > athletesCount) return;

		try {
			await updateControl({
				competitionId: control.competitionId,
				view: control.view,
				categoryId: control.categoryId,
				mode: control.mode,
				revealIndex: nextIndex,
				theme: control.theme,
				scale: control.scale,
				showHeader: control.showHeader,
			});
		} catch (error) {
			toast.error("Erreur de mise à jour");
		}
	};

	const handleReset = async () => {
		try {
			await updateControl({
				competitionId: competitionId,
				view: "idle",
				mode: "standard",
				revealIndex: 0,
			});
			toast.info("Affichage TV réinitialisé");
		} catch (error) {
			toast.error("Erreur");
		}
	};

	const handlePublish = async () => {
		if (!control?.categoryId) return;
		try {
			await publishResults({
				competitionId,
				categoryId: control.categoryId as Id<"category">,
			});
			toast.success("Résultats publiés officiellement");
		} catch (error) {
			toast.error("Erreur lors de la publication");
		}
	};

	const currentResult = results?.find(
		(r) => r.categoryId === control?.categoryId,
	);
	const isFinished =
		athletesCount !== undefined && (control?.revealIndex || 0) >= athletesCount;
	const isPublished = currentResult?.final;

	return (
		<Card className="border-primary/20 bg-primary/5">
			<CardHeader className="pb-3">
				<CardTitle className="text-sm font-black uppercase flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<Tv className="w-4 h-4 text-primary" />
						Télécommande Cérémonie
					</div>
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-6">
				{/* Step 1: Configuration */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-background/50 rounded-xl border">
					<div className="space-y-1.5">
						<Label className="text-[10px] font-bold uppercase text-muted-foreground">
							Catégorie
						</Label>
						<Select
							value={selectedCategory}
							onValueChange={setSelectedCategory}
						>
							<SelectTrigger>
								<SelectValue placeholder="Choisir..." />
							</SelectTrigger>
							<SelectContent>
								{results?.map((r) => (
									<SelectItem key={r.categoryId} value={r.categoryId || ""}>
										{r.category?.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-1.5">
						<Label className="text-[10px] font-bold uppercase text-muted-foreground">
							Ordre de Révélation
						</Label>
						<Select value={mode} onValueChange={setMode}>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="podium">Podium (3 → 2 → 1 → ...)</SelectItem>
								<SelectItem value="standard">
									Standard (1 → 2 → 3 → ...)
								</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="md:col-span-2 flex flex-wrap gap-2">
						<Button className="w-full sm:flex-1 font-bold" onClick={handlePush}>
							<Play className="w-4 h-4 mr-2" />
							Lancer la Cérémonie
						</Button>
						<div className="flex gap-2 w-full sm:w-auto">
							<Button
								variant="outline"
								size="icon"
								onClick={handleReset}
								className="flex-1 sm:w-10"
							>
								<RotateCcw className="w-4 h-4" />
							</Button>
							<Button
								variant="secondary"
								size="icon"
								asChild
								className="flex-1 sm:w-10"
							>
								<a
									href={`/competition/${competitionId}/result-tv`}
									target="_blank"
									rel="noreferrer"
								>
									<Monitor className="w-4 h-4" />
								</a>
							</Button>
						</div>
					</div>
				</div>

				{/* Step 2: Live Controls */}
				{control?.view === "results" && (
					<div className="flex flex-col items-center gap-4 p-6 bg-primary/10 rounded-[2rem] border-2 border-primary animate-in zoom-in-95">
						<div className="text-xs font-black uppercase text-primary tracking-widest">
							Contrôle du Direct
						</div>

						<div className="flex items-center gap-8">
							<Button
								variant="outline"
								className="h-16 w-16 rounded-full border-2"
								onClick={() => handleReveal(-1)}
								disabled={(control.revealIndex || 0) <= 0}
							>
								<ChevronLeft className="h-8 w-8" />
							</Button>

							<div className="flex flex-col items-center">
								<span className="text-4xl font-black text-primary">
									{control.revealIndex || 0}
								</span>
								<span className="text-[10px] font-bold uppercase text-muted-foreground">
									Révélé / {athletesCount || "?"}
								</span>
							</div>

							<Button
								variant="default"
								className="h-16 w-16 rounded-full shadow-lg shadow-primary/20"
								onClick={() => handleReveal(1)}
								disabled={
									athletesCount !== undefined &&
									(control.revealIndex || 0) >= athletesCount
								}
							>
								<ChevronRight className="h-8 w-8" />
							</Button>
						</div>

						<div className="text-[10px] font-medium text-muted-foreground text-center italic">
							Utilisez les flèches pour afficher les gymnastes un par un.
							<br />
							{control.mode === "podium" &&
								control.revealIndex === 0 &&
								"Prochain : 3ème place"}
							{control.mode === "podium" &&
								(control.revealIndex || 0) < 3 &&
								"Phase Podium Active"}
							{(control.revealIndex || 0) >= 3 && "Phase Liste Active"}
						</div>

						{isFinished && (
							<Button
								variant={isPublished ? "secondary" : "default"}
								className={`w-full font-bold transition-all ${
									!isPublished
										? "bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20"
										: ""
								}`}
								onClick={handlePublish}
								disabled={isPublished}
							>
								<Globe className="w-4 h-4 mr-2" />
								{isPublished ? "Résultats Publiés" : "Publier les Résultats"}
							</Button>
						)}
					</div>
				)}

				<AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Résultats non vérifiés</AlertDialogTitle>
							<AlertDialogDescription>
								Les résultats pour cette catégorie n'ont pas encore été
								vérifiés. Êtes-vous sûr de vouloir lancer la cérémonie ?
							</AlertDialogDescription>
						</AlertDialogHeader>
						<AlertDialogFooter>
							<AlertDialogCancel>Annuler</AlertDialogCancel>
							<AlertDialogAction onClick={performPush}>
								Lancer quand même
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			</CardContent>
		</Card>
	);
}
