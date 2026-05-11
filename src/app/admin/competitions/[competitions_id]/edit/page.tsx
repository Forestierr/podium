"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { AlertCircle, Save, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";

export default function CompetitionEditPage() {
	const params = useParams();
	const competitions_id = params?.competitions_id as Id<"competition">;
	const router = useRouter();

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id,
	});

	const [formData, setFormData] = useState({
		name: "",
		location: "",
		startDate: "",
		endDate: "",
		region: "",
		type: "",
		bypassTimeCheck: false,
		closeOnTimeEnd: true,
		earlyAccessMinutes: 0,
	});
	const [initialData, setInitialData] = useState<typeof formData | null>(null);

	useEffect(() => {
		if (competition) {
			const data = {
				name: competition.name,
				location: competition.location,
				startDate: competition.startDate,
				endDate: competition.endDate,
				region: competition.region,
				type: competition.type,
				bypassTimeCheck: competition.bypassTimeCheck ?? false,
				closeOnTimeEnd: competition.closeOnTimeEnd ?? true,
				earlyAccessMinutes: competition.earlyAccessMinutes ?? 0,
			};
			setFormData(data);
			setInitialData(data);
		}
	}, [competition]);

	const isDirty =
		initialData !== null &&
		JSON.stringify(formData) !== JSON.stringify(initialData);

	// Warn before leaving the page if there are unsaved changes
	useEffect(() => {
		const handleBeforeUnload = (e: BeforeUnloadEvent) => {
			if (isDirty) {
				e.preventDefault();
				e.returnValue = "";
			}
		};

		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => window.removeEventListener("beforeunload", handleBeforeUnload);
	}, [isDirty]);

	const updateCompetition = useMutation(api.competitions.updateCompetition);
	const deleteCompetition = useMutation(api.competitions.deleteCompetition);

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await updateCompetition({
				id: competitions_id,
				...formData,
			});
			setInitialData(formData);
			toast.success("Compétition mise à jour avec succès.");
		} catch (error) {
			console.error(error);
			toast.error("Erreur lors de la mise à jour de la compétition.");
		}
	};

	const handleDelete = async () => {
		if (confirm("Êtes-vous sûr de vouloir supprimer cette compétition ?")) {
			try {
				await deleteCompetition({ competitionId: competitions_id });
				toast.success("Compétition supprimée.");
				router.push("/admin/competitions");
			} catch (error) {
				console.error(error);
				toast.error("Erreur lors de la suppression de la compétition.");
			}
		}
	};

	if (competition === undefined)
		return <div className="text-center py-12">Chargement...</div>;

	return (
		<div className="max-w-2xl mx-auto space-y-6">
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold tracking-tight">
						Paramètres de la compétition
					</h1>
					<p className="text-muted-foreground">
						Modifiez les informations générales de l'événement.
					</p>
				</div>
				{isDirty && (
					<Badge
						variant="outline"
						className="w-fit bg-orange-50 text-orange-700 border-orange-200 animate-pulse"
					>
						<AlertCircle className="mr-1 h-3 w-3" /> Modifications non
						enregistrées
					</Badge>
				)}
			</div>

			<form onSubmit={handleSave}>
				<Card>
					<CardHeader>
						<CardTitle>Informations générales</CardTitle>
						<CardDescription>
							Détails visibles par tous les participants.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-2">
							<Label htmlFor="name">Nom de la compétition</Label>
							<Input
								id="name"
								value={formData.name}
								onChange={(e) =>
									setFormData({ ...formData, name: e.target.value })
								}
								required
							/>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="location">Lieu</Label>
							<Input
								id="location"
								value={formData.location}
								onChange={(e) =>
									setFormData({ ...formData, location: e.target.value })
								}
								required
							/>
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="grid gap-2">
								<Label htmlFor="startDate">Date de début</Label>
								<Input
									id="startDate"
									type="date"
									value={formData.startDate}
									onChange={(e) =>
										setFormData({ ...formData, startDate: e.target.value })
									}
									required
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="endDate">Date de fin</Label>
								<Input
									id="endDate"
									type="date"
									value={formData.endDate}
									onChange={(e) =>
										setFormData({ ...formData, endDate: e.target.value })
									}
									required
								/>
							</div>
						</div>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="grid gap-2">
								<Label htmlFor="region">Région</Label>
								<Input
									id="region"
									value={formData.region}
									onChange={(e) =>
										setFormData({ ...formData, region: e.target.value })
									}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="type">Type (ex: Qualification, Finale)</Label>
								<Input
									id="type"
									value={formData.type}
									onChange={(e) =>
										setFormData({ ...formData, type: e.target.value })
									}
								/>
							</div>
						</div>

						<div className="pt-4 border-t border-border mt-4 space-y-4">
							<h3 className="text-lg font-semibold px-1">
								Paramètres de notation
							</h3>

							<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border p-4 bg-muted/30">
								<div className="space-y-0.5">
									<Label className="text-base font-semibold">
										Fermeture automatique
									</Label>
									<p className="text-sm text-muted-foreground">
										Bloque l'accès à la notation dès que l'heure de fin du
										tournus est dépassée.
									</p>
								</div>
								<Switch
									id="closeOnTimeEnd"
									checked={formData.closeOnTimeEnd}
									onCheckedChange={(checked) =>
										setFormData({ ...formData, closeOnTimeEnd: checked })
									}
								/>
							</div>

							<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border p-4 bg-muted/30">
								<div className="space-y-0.5">
									<Label className="text-base font-semibold">
										Accès anticipé (Minutes)
									</Label>
									<p className="text-sm text-muted-foreground">
										Nombre de minutes avant le début officiel où la notation
										devient possible.
									</p>
								</div>
								<div className="flex items-center gap-3">
									<div className="flex items-center gap-1.5">
										<Input
											type="number"
											min="0"
											max="23"
											value={Math.floor(formData.earlyAccessMinutes / 60)}
											onChange={(e) => {
												const h = Math.max(
													0,
													Number.parseInt(e.target.value) || 0,
												);
												const m = formData.earlyAccessMinutes % 60;
												setFormData({
													...formData,
													earlyAccessMinutes: h * 60 + m,
												});
											}}
											className="w-16 text-center h-10"
										/>
										<span className="text-sm font-medium text-muted-foreground">
											h
										</span>
									</div>
									<div className="flex items-center gap-1.5">
										<Input
											type="number"
											min="0"
											max="59"
											value={formData.earlyAccessMinutes % 60}
											onChange={(e) => {
												const h = Math.floor(formData.earlyAccessMinutes / 60);
												const m = Math.max(
													0,
													Math.min(59, Number.parseInt(e.target.value) || 0),
												);
												setFormData({
													...formData,
													earlyAccessMinutes: h * 60 + m,
												});
											}}
											className="w-16 text-center h-10"
										/>
										<span className="text-sm font-medium text-muted-foreground">
											min
										</span>
									</div>
								</div>
							</div>

							<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-lg border p-4 bg-muted/30">
								<div className="space-y-0.5">
									<Label className="text-base font-semibold">
										Mode Manuel (Bypass Heures)
									</Label>
									<p className="text-sm text-muted-foreground">
										Activez ceci en cas d'urgence pour permettre aux juges
										d'accéder à leur notation même en dehors des heures prévues
										du tournus.
									</p>
								</div>
								<Switch
									id="bypass"
									checked={formData.bypassTimeCheck}
									onCheckedChange={(checked) =>
										setFormData({ ...formData, bypassTimeCheck: checked })
									}
								/>
							</div>
						</div>
					</CardContent>
					<CardFooter className="flex flex-col sm:flex-row justify-between gap-4 border-t border-border pt-6">
						<Button
							type="button"
							variant="destructive"
							size="sm"
							onClick={handleDelete}
							className="w-full sm:w-auto order-2 sm:order-1"
						>
							<Trash2 className="mr-2 h-4 w-4" /> Supprimer
						</Button>
						<Button
							type="submit"
							size="sm"
							className="w-full sm:w-auto order-1 sm:order-2"
						>
							<Save className="mr-2 h-4 w-4" /> Enregistrer les modifications
						</Button>
					</CardFooter>
				</Card>
			</form>

			<Alert variant="destructive">
				<AlertCircle className="h-4 w-4" />
				<AlertTitle>Zone de danger</AlertTitle>
				<AlertDescription>
					La suppression d'une compétition est irréversible et supprimera tous
					les scores et planifications associés.
				</AlertDescription>
			</Alert>
		</div>
	);
}
