"use client";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import {
	Check,
	Plus,
	Search,
	Trash2,
	UserCircle,
	UserPlus,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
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
import { ScrollArea } from "~/components/ui/scroll-area";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { cn } from "~/lib/utils";

export default function AdminGymnastsPage() {
	const params = useParams();
	const competitions_id = params?.competitions_id as Id<"competition">;
	const [searchTerm, setSearchTerm] = useState("");
	const [availableSearchTerm, setAvailableSearchTerm] = useState("");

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

	const [selectedGymnastIds, setSelectedGymnastIds] = useState<Set<string>>(
		new Set(),
	);
	const [newGymnastData, setNewGymnastData] = useState({
		firstName: "",
		lastName: "",
		birthYear: new Date().getFullYear().toString(),
		gender: "M",
		clubId: "" as Id<"club">,
		categoryId: "" as Id<"category">,
	});

	// Filter out gymnasts already in competition
	const availableGymnastsList = useMemo(() => {
		if (!allGymnasts || !competitionGymnasts) return [];
		return allGymnasts.filter(
			(g) => !competitionGymnasts.some((cg) => cg._id === g._id),
		);
	}, [allGymnasts, competitionGymnasts]);

	// Group available gymnasts by category
	const groupedAvailableGymnasts = useMemo(() => {
		const filtered = availableGymnastsList.filter((g) => {
			const fullName = `${g.firstName} ${g.lastName}`.toLowerCase();
			const club =
				clubs?.find((c) => c._id === g.clubId)?.name?.toLowerCase() || "";
			return (
				fullName.includes(availableSearchTerm.toLowerCase()) ||
				club.includes(availableSearchTerm.toLowerCase())
			);
		});

		const grouped: Record<string, typeof availableGymnastsList> = {};
		for (const g of filtered) {
			const cat =
				categories?.find((c) => c._id === g.categoryId)?.name ||
				"Sans catégorie";
			if (!grouped[cat]) grouped[cat] = [];
			grouped[cat].push(g);
		}
		return grouped;
	}, [availableGymnastsList, availableSearchTerm, categories, clubs]);

	const filteredGymnasts = competitionGymnasts?.filter(
		(g: { firstName: string; lastName: string; club: string }) =>
			g.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.club.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const handleAddExisting = async () => {
		if (selectedGymnastIds.size === 0) return;
		try {
			const promises = Array.from(selectedGymnastIds).map((id) =>
				addGymnastToComp({
					gymnastId: id as Id<"gymnast">,
					competitionId: competitions_id,
				}),
			);
			await Promise.all(promises);
			toast.success(`${selectedGymnastIds.size} gymnaste(s) ajouté(s).`);
			setIsAddExistingOpen(false);
			setSelectedGymnastIds(new Set());
			setAvailableSearchTerm("");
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
				<CardContent className="p-0 sm:p-6">
					<div className="hidden sm:block overflow-x-auto">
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

					{/* Mobile View: Card-based layout */}
					<div className="sm:hidden divide-y divide-border">
						{competitionGymnasts === undefined ? (
							<div className="p-8 text-center text-muted-foreground">
								Chargement...
							</div>
						) : filteredGymnasts?.length === 0 ? (
							<div className="p-8 text-center text-muted-foreground">
								Aucun gymnaste trouvé.
							</div>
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
									<div key={g._id} className="p-4 space-y-3">
										<div className="flex justify-between items-start">
											<div className="flex items-center">
												<div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mr-3">
													<UserCircle className="h-5 w-5 text-primary" />
												</div>
												<div>
													<p className="font-bold">
														{g.lastName} {g.firstName}
													</p>
													<p className="text-xs text-muted-foreground">
														{g.club} • {g.birthYear}
													</p>
												</div>
											</div>
											<span className="bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-[10px] font-medium">
												{g.category}
											</span>
										</div>
										<div className="flex justify-end">
											<Button
												variant="outline"
												size="sm"
												className="text-destructive border-destructive/20 hover:bg-destructive/5"
												onClick={() => handleRemove(g._id)}
											>
												<Trash2 className="h-4 w-4 mr-2" /> Retirer
											</Button>
										</div>
									</div>
								),
							)
						)}
					</div>
				</CardContent>
			</Card>

			{/* Dialog Add Existing */}
			<Dialog open={isAddExistingOpen} onOpenChange={setIsAddExistingOpen}>
				<DialogContent className="sm:max-w-[600px] flex flex-col max-h-[95vh]">
					<DialogHeader>
						<DialogTitle>Ajouter des gymnastes existants</DialogTitle>
						<DialogDescription>
							Sélectionnez les gymnastes à inscrire à la compétition.
						</DialogDescription>
					</DialogHeader>
					<div className="flex flex-col py-4 overflow-hidden">
						<div className="relative mb-4">
							<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Rechercher par nom ou club..."
								className="pl-8"
								value={availableSearchTerm}
								onChange={(e) => setAvailableSearchTerm(e.target.value)}
							/>
						</div>

						<ScrollArea className="h-[450px] w-full rounded-md border p-4">
							{Object.keys(groupedAvailableGymnasts).length === 0 ? (
								<p className="text-sm text-muted-foreground text-center py-8">
									Aucun gymnaste disponible trouvé.
								</p>
							) : (
								Object.entries(groupedAvailableGymnasts).map(
									([category, gymnasts]) => (
										<div key={category} className="mb-6 last:mb-0">
											<div className="flex items-center justify-between mb-2 sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-1">
												<h3 className="text-sm font-bold text-primary">
													{category}
												</h3>
												<Button
													type="button"
													variant="ghost"
													size="sm"
													className="h-7 text-[10px] px-2"
													onClick={() => {
														const newSet = new Set(selectedGymnastIds);
														const categoryIds = gymnasts.map((g) => g._id);
														const allInCatSelected = categoryIds.every((id) =>
															newSet.has(id),
														);

														if (allInCatSelected) {
															for (const id of categoryIds) {
																newSet.delete(id);
															}
														} else {
															for (const id of categoryIds) {
																newSet.add(id);
															}
														}
														setSelectedGymnastIds(newSet);
													}}
												>
													{gymnasts.every((g) => selectedGymnastIds.has(g._id))
														? "Tout désélectionner"
														: "Tout sélectionner"}
												</Button>
											</div>
											<div className="grid grid-cols-1 gap-1">
												{gymnasts.map((gymnast) => {
													const isSelected = selectedGymnastIds.has(
														gymnast._id,
													);
													const clubName =
														clubs?.find((c) => c._id === gymnast.clubId)
															?.name || "Sans club";

													return (
														<button
															type="button"
															key={gymnast._id}
															className={cn(
																"flex items-center space-x-3 p-2 rounded-lg transition-colors cursor-pointer hover:bg-muted/50 w-full text-left",
																isSelected && "bg-primary/5",
															)}
															onClick={(e) => {
																e.stopPropagation();
																const newSet = new Set(selectedGymnastIds);
																if (newSet.has(gymnast._id)) {
																	newSet.delete(gymnast._id);
																} else {
																	newSet.add(gymnast._id);
																}
																setSelectedGymnastIds(newSet);
															}}
														>
															<Checkbox
																checked={isSelected}
																className="pointer-events-none"
															/>
															<div className="flex-1 min-w-0">
																<p className="text-sm font-medium leading-none">
																	{gymnast.lastName} {gymnast.firstName}
																</p>
																<p className="text-[10px] text-muted-foreground mt-1 truncate">
																	{clubName}
																</p>
															</div>
															<div className="text-[10px] text-muted-foreground">
																{gymnast.birthYear}
															</div>
														</button>
													);
												})}
											</div>
										</div>
									),
								)
							)}
						</ScrollArea>
					</div>
					<div className="mt-2 p-2 bg-muted/30 rounded text-xs flex justify-between items-center">
						<span className="font-medium text-foreground">
							{selectedGymnastIds.size} gymnaste(s) sélectionné(s)
						</span>
						{selectedGymnastIds.size > 0 && (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className="h-6 text-[10px] text-destructive hover:text-destructive hover:bg-destructive/10"
								onClick={() => setSelectedGymnastIds(new Set())}
							>
								Vider la sélection
							</Button>
						)}
					</div>
					<DialogFooter className="mt-4">
						<Button
							variant="outline"
							onClick={() => setIsAddExistingOpen(false)}
						>
							Annuler
						</Button>
						<Button
							onClick={handleAddExisting}
							disabled={selectedGymnastIds.size === 0}
						>
							Ajouter à la compétition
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
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
											{c.name} ({c.gender})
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
