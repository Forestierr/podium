"use client";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Calendar, Edit, MapPin, Plus, Trash2, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";

export default function CompetitionsClient() {
	const router = useRouter();
	const competitions = useQuery(api.competitions.listCompetitions);
	const deleteCompetition = useMutation(api.competitions.deleteCompetition);

	const handleSelectCompetition = (competitionId: string) => {
		router.push(`/admin/competitions/${competitionId}/`);
	};

	const handleCreateCompetition = () => {
		router.push("/admin/competitions/new/");
	};
	const handleDeleteCompetition = async (
		e: React.MouseEvent,
		id: Id<"competition">,
	) => {
		e.stopPropagation();
		if (confirm("Êtes-vous sûr de vouloir supprimer cette compétition ?")) {
			try {
				await deleteCompetition({ competitionId: id });
				toast.success("Compétition supprimée.");
			} catch (error) {
				console.error(error);
				toast.error("Erreur lors de la suppression.");
			}
		}
	};

	const handleEditCompetition = (e: React.MouseEvent, id: string) => {
		e.stopPropagation();
		router.push(`/admin/competitions/${id}/edit`);
	};

	return (
		<div className="space-y-8">
			<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight text-foreground">
						Compétitions
					</h1>
					<p className="text-muted-foreground">
						Gérez vos compétitions de gymnastique.
					</p>
				</div>
				<Button onClick={handleCreateCompetition}>
					<Plus className="mr-2 h-4 w-4" /> Nouvelle compétition
				</Button>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
				{competitions === undefined ? (
					[1, 2, 3, 4, 5, 6].map((i) => (
						<Card key={i} className="h-full flex flex-col">
							<CardHeader className="p-6 pb-2">
								<Skeleton className="h-10 w-10 rounded-lg mb-2" />
								<Skeleton className="h-6 w-3/4" />
							</CardHeader>
							<CardContent className="p-6 pt-2 flex-1 space-y-3">
								<Skeleton className="h-4 w-1/2" />
								<Skeleton className="h-4 w-2/3" />
								<Skeleton className="h-6 w-16 rounded-md pt-2" />
							</CardContent>
							<CardFooter className="p-6 pt-0">
								<Skeleton className="h-10 w-full rounded-md" />
							</CardFooter>
						</Card>
					))
				) : competitions.length === 0 ? (
					<p className="col-span-full text-center py-12 text-muted-foreground italic">
						Aucune compétition trouvée.
					</p>
				) : (
					competitions.map((competition: Doc<"competition">, i: number) => (
						<motion.div
							key={competition._id}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.05 }}
							className="h-full"
						>
							<Card
								className="group cursor-pointer border-border bg-card hover:border-primary/50 hover:shadow-md transition-all h-full flex flex-col"
								onClick={() => handleSelectCompetition(competition._id)}
							>
								<CardHeader className="p-6 pb-2">
									<div className="flex justify-between items-start">
										<div className="p-2 bg-primary/10 rounded-lg text-primary mb-2">
											<Trophy className="h-5 w-5" />
										</div>
										<div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
											<Button
												variant="ghost"
												size="icon"
												className="h-8 w-8"
												onClick={(e) =>
													handleEditCompetition(e, competition._id)
												}
											>
												<Edit className="h-4 w-4" />
											</Button>
											<Button
												variant="ghost"
												size="icon"
												className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
												onClick={(e) =>
													handleDeleteCompetition(e, competition._id)
												}
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
									</div>
									<CardTitle className="text-xl font-bold line-clamp-1">
										{competition.name}
									</CardTitle>
								</CardHeader>
								<CardContent className="p-6 pt-2 flex-1 space-y-3">
									<div className="flex items-center text-sm text-muted-foreground font-medium">
										<Calendar className="mr-2 h-4 w-4 text-primary" />
										{new Date(competition.startDate).toLocaleDateString(
											"fr-FR",
											{
												year: "numeric",
												month: "long",
												day: "numeric",
											},
										)}
									</div>
									<div className="flex items-center text-sm text-muted-foreground font-medium">
										<MapPin className="mr-2 h-4 w-4 text-primary" />
										{competition.location}
									</div>
									<div className="pt-2">
										<span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-md">
											{competition.type}
										</span>
									</div>
								</CardContent>
								<CardFooter className="p-6 pt-0">
									<Button
										variant="outline_hover"
										className="w-full cursor-pointer group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
									>
										Gérer la compétition
									</Button>
								</CardFooter>
							</Card>
						</motion.div>
					))
				)}
			</div>
		</div>
	);
}
