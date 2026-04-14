"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { AlertCircle, Save, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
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
	});

	useEffect(() => {
		if (competition) {
			setFormData({
				name: competition.name,
				location: competition.location,
				startDate: competition.startDate,
				endDate: competition.endDate,
				region: competition.region,
				type: competition.type,
				bypassTimeCheck: competition.bypassTimeCheck ?? false,
			});
		}
	}, [competition]);

	const updateCompetition = useMutation(api.competitions.updateCompetition);
	const deleteCompetition = useMutation(api.competitions.deleteCompetition);

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await updateCompetition({
				id: competitions_id,
				...formData,
			});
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
			<div>
				<h1 className="text-2xl font-bold tracking-tight">
					Paramètres de la compétition
				</h1>
				<p className="text-muted-foreground">
					Modifiez les informations générales de l'événement.
				</p>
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

						<div className="pt-4 border-t border-border mt-4">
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
