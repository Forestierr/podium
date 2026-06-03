"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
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

export default function GymnastsClient() {
	const gymnasts = useQuery(api.gymnast.listGymnasts);
	const categories = useQuery(api.category.listCategory);
	const clubs = useQuery(api.gymnast.listClubs);

	const createGymnast = useMutation(api.gymnast.createGymnast);
	const updateGymnast = useMutation(api.gymnast.updateGymnast);
	const deleteGymnast = useMutation(api.gymnast.deleteGymnast);

	const [searchTerm, setSearchTerm] = useState("");
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [editingGymnast, setEditingGymnast] = useState<{
		_id: Id<"gymnast">;
		firstName: string;
		lastName: string;
		birthYear: string;
		gender: string;
		clubId: Id<"club">;
		categoryId: Id<"category">;
	} | null>(null);

	const [formData, setFormData] = useState({
		firstName: "",
		lastName: "",
		birthYear: "",
		gender: "M",
		clubId: "" as Id<"club">,
		categoryId: "" as Id<"category">,
	});

	const filteredGymnasts = gymnasts?.filter(
		(g) =>
			g.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.clubName.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const handleOpenCreate = () => {
		setEditingGymnast(null);
		setFormData({
			firstName: "",
			lastName: "",
			birthYear: new Date().getFullYear().toString(),
			gender: "M",
			clubId: (clubs?.[0]?._id ?? "") as Id<"club">,
			categoryId: (categories?.[0]?._id ?? "") as Id<"category">,
		});
		setIsDialogOpen(true);
	};

	const handleOpenEdit = (gymnast: {
		_id: Id<"gymnast">;
		firstName: string;
		lastName: string;
		birthYear: string;
		gender: string;
		clubId: Id<"club">;
		categoryId: Id<"category">;
	}) => {
		setEditingGymnast(gymnast);
		setFormData({
			firstName: gymnast.firstName,
			lastName: gymnast.lastName,
			birthYear: gymnast.birthYear,
			gender: gymnast.gender,
			clubId: gymnast.clubId,
			categoryId: gymnast.categoryId,
		});
		setIsDialogOpen(true);
	};

	const handleSubmit = async () => {
		if (
			!formData.firstName ||
			!formData.lastName ||
			!formData.clubId ||
			!formData.categoryId
		) {
			toast.error("Veuillez remplir tous les champs obligatoires.");
			return;
		}

		try {
			if (editingGymnast) {
				await updateGymnast({
					id: editingGymnast._id,
					...formData,
				});
				toast.success("Gymnaste mis à jour.");
			} else {
				await createGymnast(formData);
				toast.success("Gymnaste créé.");
			}
			setIsDialogOpen(false);
		} catch (error) {
			toast.error("Une erreur est survenue.");
			console.error(error);
		}
	};

	const handleDelete = async (id: Id<"gymnast">) => {
		if (confirm("Êtes-vous sûr de vouloir supprimer ce gymnaste ?")) {
			try {
				await deleteGymnast({ id });
				toast.success("Gymnaste supprimé.");
			} catch (error) {
				toast.error("Erreur lors de la suppression.");
			}
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Gymnastes</h1>
					<p className="text-muted-foreground">
						Gérez la base de données des gymnastes.
					</p>
				</div>

				<Button onClick={handleOpenCreate}>
					<Plus className="mr-2 h-4 w-4" /> Ajouter un gymnaste
				</Button>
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
									<th className="px-4 py-3 font-medium">Nom</th>
									<th className="px-4 py-3 font-medium">Prénom</th>
									<th className="px-4 py-3 font-medium">Année</th>
									<th className="px-4 py-3 font-medium">Club</th>
									<th className="px-4 py-3 font-medium">Catégorie</th>
									<th className="px-4 py-3 font-medium text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{gymnasts === undefined ? (
									<tr>
										<td
											colSpan={6}
											className="px-4 py-8 text-center text-muted-foreground"
										>
											Chargement...
										</td>
									</tr>
								) : filteredGymnasts?.length === 0 ? (
									<tr>
										<td
											colSpan={6}
											className="px-4 py-8 text-center text-muted-foreground"
										>
											Aucun gymnaste trouvé.
										</td>
									</tr>
								) : (
									filteredGymnasts?.map((g) => (
										<tr
											key={g._id}
											className="hover:bg-muted/30 transition-colors"
										>
											<td className="px-4 py-3 font-bold">{g.lastName}</td>
											<td className="px-4 py-3">{g.firstName}</td>
											<td className="px-4 py-3">{g.birthYear}</td>
											<td className="px-4 py-3">{g.clubName}</td>
											<td className="px-4 py-3">
												<span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs">
													{g.categoryName}
												</span>
											</td>
											<td className="px-4 py-3 text-right space-x-2">
												<Button
													variant="ghost"
													size="icon"
													onClick={() => handleOpenEdit(g)}
												>
													<Edit className="h-4 w-4" />
												</Button>
												<Button
													variant="ghost"
													size="icon"
													className="text-destructive hover:text-destructive hover:bg-destructive/10"
													onClick={() => handleDelete(g._id)}
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					{/* Mobile View: Card-based layout */}
					<div className="sm:hidden divide-y divide-border">
						{gymnasts === undefined ? (
							<div className="p-8 text-center text-muted-foreground">
								Chargement...
							</div>
						) : filteredGymnasts?.length === 0 ? (
							<div className="p-8 text-center text-muted-foreground">
								Aucun gymnaste trouvé.
							</div>
						) : (
							filteredGymnasts?.map((g) => (
								<div key={g._id} className="p-4 space-y-3">
									<div className="flex justify-between items-start">
										<div>
											<p className="font-bold text-lg">
												{g.lastName} {g.firstName}
											</p>
											<p className="text-sm text-muted-foreground">
												{g.clubName} • {g.birthYear}
											</p>
										</div>
										<span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs">
											{g.categoryName}
										</span>
									</div>
									<div className="flex justify-end gap-2">
										<Button
											variant="outline"
											size="sm"
											onClick={() => handleOpenEdit(g)}
										>
											<Edit className="h-4 w-4 mr-2" /> Modifier
										</Button>
										<Button
											variant="outline"
											size="sm"
											className="text-destructive border-destructive/20 hover:bg-destructive/5"
											onClick={() => handleDelete(g._id)}
										>
											<Trash2 className="h-4 w-4 mr-2" /> Supprimer
										</Button>
									</div>
								</div>
							))
						)}
					</div>
				</CardContent>
			</Card>

			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="sm:max-w-[500px]">
					<DialogHeader>
						<DialogTitle>
							{editingGymnast ? "Modifier le gymnaste" : "Ajouter un gymnaste"}
						</DialogTitle>
						<DialogDescription>
							Remplissez les informations ci-dessous.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="grid gap-2">
								<Label htmlFor="firstName">Prénom</Label>
								<Input
									id="firstName"
									value={formData.firstName}
									onChange={(e) =>
										setFormData({ ...formData, firstName: e.target.value })
									}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="lastName">Nom</Label>
								<Input
									id="lastName"
									value={formData.lastName}
									onChange={(e) =>
										setFormData({ ...formData, lastName: e.target.value })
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
									value={formData.birthYear}
									onChange={(e) =>
										setFormData({ ...formData, birthYear: e.target.value })
									}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="gender">Genre</Label>
								<Select
									value={formData.gender}
									onValueChange={(v) => setFormData({ ...formData, gender: v })}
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
								value={formData.clubId}
								onValueChange={(v) =>
									setFormData({ ...formData, clubId: v as Id<"club"> })
								}
							>
								<SelectTrigger id="club">
									<SelectValue placeholder="Sélectionnez un club" />
								</SelectTrigger>
								<SelectContent>
									{clubs?.map((c) => (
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
								value={formData.categoryId}
								onValueChange={(v) =>
									setFormData({ ...formData, categoryId: v as Id<"category"> })
								}
							>
								<SelectTrigger id="category">
									<SelectValue placeholder="Sélectionnez une catégorie" />
								</SelectTrigger>
								<SelectContent>
									{categories?.map((c) => (
										<SelectItem key={c._id} value={c._id}>
											{c.name} ({c.gender})
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsDialogOpen(false)}>
							Annuler
						</Button>
						<Button onClick={handleSubmit}>
							{editingGymnast ? "Enregistrer" : "Créer"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
