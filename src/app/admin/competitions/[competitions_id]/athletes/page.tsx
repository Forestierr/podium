"use client";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { Plus, Search, Trash2, UserCircle, UserPlus } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

export default function AdminGymnastsPage() {
	const params = useParams();
	const competitions_id = params?.competitions_id as Id<"competition">;
	const [searchTerm, setSearchTerm] = useState("");

	const competitionGymnasts = useQuery(api.judge.listGymnastsForCompetition, {
		competitionId: competitions_id,
	});

	const allGymnasts = useQuery(api.gymnast.listGymnasts);
	const categories = useQuery(api.category.listCategory);
	const clubs = useQuery(api.gymnast.listClubs);

	const addGymnastToComp = useMutation(api.gymnast.addGymnastToCompetition);
	const removeGymnastFromComp = useMutation(
		api.gymnast.removeGymnastFromCompetition,
	);
	const createGymnast = useMutation(api.gymnast.createGymnast);

	const [isAddExistingOpen, setIsAddExistingOpen] = useState(false);
	const [isCreateNewOpen, setIsCreateNewOpen] = useState(false);

	const [selectedGymnastId, setSelectedGymnastId] = useState<string>("");
	const [newGymnastData, setNewGymnastData] = useState({
		firstName: "",
		lastName: "",
		birthYear: new Date().getFullYear().toString(),
		gender: "M",
		clubId: "" as Id<"club">,
		categoryId: "" as Id<"category">,
	});

	const filteredGymnasts = competitionGymnasts?.filter(
		(g: { firstName: string; lastName: string; club: string }) =>
			g.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.club.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const handleAddExisting = async () => {
		if (!selectedGymnastId) return;
		try {
			await addGymnastToComp({
				gymnastId: selectedGymnastId as Id<"gymnast">,
				competitionId: competitions_id,
			});
			toast.success("Gymnaste ajouté à la compétition.");
			setIsAddExistingOpen(false);
			setSelectedGymnastId("");
		} catch (error) {
			toast.error("Erreur lors de l'ajout.");
		}
	};

	const handleCreateNew = async () => {
		if (
			!newGymnastData.firstName ||
			!newGymnastData.lastName ||
			!newGymnastData.clubId ||
			!newGymnastData.categoryId
		) {
			toast.error("Veuillez remplir tous les champs.");
			return;
		}
		try {
			const gymnastId = await createGymnast(newGymnastData);
			await addGymnastToComp({
				gymnastId,
				competitionId: competitions_id,
			});
			toast.success("Gymnaste créé et ajouté.");
			setIsCreateNewOpen(false);
			setNewGymnastData({
				firstName: "",
				lastName: "",
				birthYear: new Date().getFullYear().toString(),
				gender: "M",
				clubId: "" as Id<"club">,
				categoryId: "" as Id<"category">,
			});
		} catch (error) {
			toast.error("Erreur lors de la création.");
		}
	};

	const handleRemove = async (gymnastId: Id<"gymnast">) => {
		if (confirm("Retirer ce gymnaste de la compétition ?")) {
			try {
				await removeGymnastFromComp({
					gymnastId,
					competitionId: competitions_id,
				});
				toast.success("Gymnaste retiré.");
			} catch (error) {
				toast.error("Erreur lors du retrait.");
			}
		}
	};

	// Filter out gymnasts already in competition for the "Add Existing" dropdown
	const availableGymnasts = allGymnasts?.filter(
		(g: { _id: Id<"gymnast"> }) =>
			!competitionGymnasts?.some(
				(cg: { _id: Id<"gymnast"> }) => cg._id === g._id,
			),
	);

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-2xl font-bold tracking-tight">
						Gymnastes de la compétition
					</h1>
					<p className="text-muted-foreground">
						Liste des participants inscrits à cet événement.
					</p>
				</div>

				<div className="flex flex-col sm:flex-row gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => setIsAddExistingOpen(true)}
					>
						<UserPlus className="mr-2 h-4 w-4" /> Ajouter existant
					</Button>
					<Button size="sm" onClick={() => setIsCreateNewOpen(true)}>
						<Plus className="mr-2 h-4 w-4" /> Nouveau gymnaste
					</Button>
				</div>
			</div>

			<Card>
				<CardHeader>
					<div className="relative">
						<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Rechercher un gymnaste, un club..."
							className="pl-8"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<table className="w-full text-sm text-left">
							<thead className="text-xs text-muted-foreground uppercase bg-muted/50">
								<tr>
									<th className="px-4 py-3 font-medium">Nom complet</th>
									<th className="px-4 py-3 font-medium">Année</th>
									<th className="px-4 py-3 font-medium">Club</th>
									<th className="px-4 py-3 font-medium">Catégorie</th>
									<th className="px-4 py-3 font-medium text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{competitionGymnasts === undefined ? (
									<tr>
										<td
											colSpan={5}
											className="px-4 py-8 text-center text-muted-foreground"
										>
											Chargement...
										</td>
									</tr>
								) : filteredGymnasts?.length === 0 ? (
									<tr>
										<td
											colSpan={5}
											className="px-4 py-8 text-center text-muted-foreground"
										>
											Aucun gymnaste trouvé.
										</td>
									</tr>
								) : (
									filteredGymnasts?.map(
										(g: {
											_id: Id<"gymnast">;
											lastName: string;
											firstName: string;
											birthYear: string;
											club: string;
											category: string;
										}) => (
											<tr
												key={g._id}
												className="hover:bg-muted/30 transition-colors"
											>
												<td className="px-4 py-3 flex items-center">
													<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
														<UserCircle className="h-4 w-4 text-primary" />
													</div>
													<span className="font-bold">
														{g.lastName} {g.firstName}
													</span>
												</td>
												<td className="px-4 py-3">{g.birthYear}</td>
												<td className="px-4 py-3">{g.club}</td>
												<td className="px-4 py-3">
													<span className="bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
														{g.category}
													</span>
												</td>
												<td className="px-4 py-3 text-right">
													<Button
														variant="ghost"
														size="icon"
														className="text-destructive hover:bg-destructive/10"
														onClick={() => handleRemove(g._id)}
													>
														<Trash2 className="h-4 w-4" />
													</Button>
												</td>
											</tr>
										),
									)
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>

			{/* Dialog Add Existing */}
			<Dialog open={isAddExistingOpen} onOpenChange={setIsAddExistingOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Ajouter un gymnaste existant</DialogTitle>
						<DialogDescription>
							Choisissez un gymnaste dans la base de données.
						</DialogDescription>
					</DialogHeader>
					<div className="py-4">
						<Label htmlFor="gymnast-select">Sélectionner un gymnaste</Label>
						<Select
							value={selectedGymnastId}
							onValueChange={setSelectedGymnastId}
						>
							<SelectTrigger className="mt-2">
								<SelectValue placeholder="Sélectionnez un gymnaste" />
							</SelectTrigger>
							<SelectContent>
								{availableGymnasts?.map(
									(g: {
										_id: Id<"gymnast">;
										lastName: string;
										firstName: string;
										clubName: string;
									}) => (
										<SelectItem key={g._id} value={g._id}>
											{g.lastName} {g.firstName} ({g.clubName})
										</SelectItem>
									),
								)}
							</SelectContent>
						</Select>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsAddExistingOpen(false)}
						>
							Annuler
						</Button>
						<Button onClick={handleAddExisting} disabled={!selectedGymnastId}>
							Ajouter
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Dialog Create New */}
			<Dialog open={isCreateNewOpen} onOpenChange={setIsCreateNewOpen}>
				<DialogContent className="sm:max-w-[500px]">
					<DialogHeader>
						<DialogTitle>Nouveau gymnaste</DialogTitle>
						<DialogDescription>
							Créez un nouveau gymnaste et ajoutez-le à la compétition.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="grid gap-2">
								<Label htmlFor="firstName">Prénom</Label>
								<Input
									id="firstName"
									value={newGymnastData.firstName}
									onChange={(e) =>
										setNewGymnastData({
											...newGymnastData,
											firstName: e.target.value,
										})
									}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="lastName">Nom</Label>
								<Input
									id="lastName"
									value={newGymnastData.lastName}
									onChange={(e) =>
										setNewGymnastData({
											...newGymnastData,
											lastName: e.target.value,
										})
									}
								/>
							</div>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div className="grid gap-2">
								<Label htmlFor="birthYear">Année de naissance</Label>
								<Input
									id="birthYear"
									type="number"
									value={newGymnastData.birthYear}
									onChange={(e) =>
										setNewGymnastData({
											...newGymnastData,
											birthYear: e.target.value,
										})
									}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="gender">Genre</Label>
								<Select
									value={newGymnastData.gender}
									onValueChange={(v) =>
										setNewGymnastData({ ...newGymnastData, gender: v })
									}
								>
									<SelectTrigger id="gender">
										<SelectValue placeholder="Genre" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="M">Masculin</SelectItem>
										<SelectItem value="F">Féminin</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="club">Club</Label>
							<Select
								value={newGymnastData.clubId}
								onValueChange={(v) =>
									setNewGymnastData({
										...newGymnastData,
										clubId: v as Id<"club">,
									})
								}
							>
								<SelectTrigger id="club">
									<SelectValue placeholder="Sélectionnez un club" />
								</SelectTrigger>
								<SelectContent>
									{clubs?.map((c: Doc<"club">) => (
										<SelectItem key={c._id} value={c._id}>
											{c.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="category">Catégorie</Label>
							<Select
								value={newGymnastData.categoryId}
								onValueChange={(v) =>
									setNewGymnastData({
										...newGymnastData,
										categoryId: v as Id<"category">,
									})
								}
							>
								<SelectTrigger id="category">
									<SelectValue placeholder="Sélectionnez une catégorie" />
								</SelectTrigger>
								<SelectContent>
									{categories?.map((c: Doc<"category">) => (
										<SelectItem key={c._id} value={c._id}>
											{c.name} ({c.sex})
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsCreateNewOpen(false)}>
							Annuler
						</Button>
						<Button onClick={handleCreateNew}>Créer et ajouter</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
