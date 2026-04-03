"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { Plus, Search, UserPlus, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import { toast } from "sonner";

export default function JudgesPage() {
	const judges = useQuery(api.judge.listJudge, { ignoreJudgeIds: [] });
	const createJudge = useMutation(api.judge.createJudge);
	
	const [searchTerm, setSearchTerm] = useState("");
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [newJudge, setNewJudge] = useState({ name: "", email: "" });

	const filteredJudges = judges?.filter(
		(judge) =>
			judge.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			judge.email.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	const handleCreateJudge = async () => {
		if (!newJudge.name || !newJudge.email) {
			toast.error("Veuillez remplir tous les champs.");
			return;
		}

		try {
			await createJudge({
				name: newJudge.name,
				email: newJudge.email,
			});
			toast.success("Juge créé avec succès.");
			setIsCreateDialogOpen(false);
			setNewJudge({ name: "", email: "" });
		} catch (error) {
			toast.error("Erreur lors de la création du juge.");
			console.error(error);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Juges</h1>
					<p className="text-muted-foreground">Gérez la liste des juges et invitez-en de nouveaux.</p>
				</div>
				
				<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
					<DialogTrigger asChild>
						<Button className="w-full md:w-auto">
							<UserPlus className="mr-2 h-4 w-4" /> Créer un juge
						</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Ajouter un nouveau juge</DialogTitle>
							<DialogDescription>
								Entrez les informations du juge pour l'ajouter à la plateforme.
							</DialogDescription>
						</DialogHeader>
						<div className="grid gap-4 py-4">
							<div className="grid gap-2">
								<Label htmlFor="name">Nom complet</Label>
								<Input
									id="name"
									placeholder="Ex: Jean Dupont"
									value={newJudge.name}
									onChange={(e) => setNewJudge({ ...newJudge, name: e.target.value })}
								/>
							</div>
							<div className="grid gap-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									type="email"
									placeholder="Ex: jean.dupont@example.com"
									value={newJudge.email}
									onChange={(e) => setNewJudge({ ...newJudge, email: e.target.value })}
								/>
							</div>
						</div>
						<DialogFooter>
							<Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annuler</Button>
							<Button onClick={handleCreateJudge}>Créer</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>

			<Card>
				<CardHeader>
					<div className="relative">
						<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Rechercher un juge..."
							className="pl-8"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{judges === undefined ? (
							<p className="text-center py-8 text-muted-foreground">Chargement...</p>
						) : filteredJudges?.length === 0 ? (
							<p className="text-center py-8 text-muted-foreground">Aucun juge trouvé.</p>
						) : (
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{filteredJudges?.map((judge) => (
									<Card key={judge._id} className="overflow-hidden border-border bg-card/50">
										<CardContent className="p-4">
											<div className="flex items-start justify-between">
												<div className="space-y-1">
													<p className="font-bold text-foreground">{judge.name}</p>
													<div className="flex items-center text-xs text-muted-foreground">
														<Mail className="mr-1 h-3 w-3" />
														{judge.email}
													</div>
												</div>
												<div className="bg-primary/10 text-primary p-2 rounded-full">
													<UserPlus className="h-4 w-4" />
												</div>
											</div>
											<div className="mt-4 flex gap-2">
												<Button variant="ghost" size="sm" className="text-xs h-8">Modifier</Button>
												<Button variant="ghost" size="sm" className="text-xs h-8 text-destructive hover:text-destructive">Supprimer</Button>
											</div>
										</CardContent>
									</Card>
								))}
							</div>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
