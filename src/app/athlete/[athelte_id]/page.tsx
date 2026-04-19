"use client";

import { motion } from "framer-motion";
import {
	Award,
	Calendar,
	ChevronLeft,
	MapPin,
	Trophy,
	User,
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import React from "react";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

interface AthleteScore {
	_id: string;
	apparatus: string;
	average: number;
	competitionName: string;
	competitionDate: string;
}

interface CompetitionGroup {
	name: string;
	date: string;
	scores: AthleteScore[];
}

export default function AthleteProfilePage() {
	const params = useParams();
	const router = useRouter();
	const gymnastId = params?.athelte_id as Id<"gymnast">;

	const gymnast = useQuery(api.gymnast.getGymnastDetails, {
		gymnastId: gymnastId,
	});

	if (gymnast === undefined) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-pulse flex flex-col items-center">
					<div className="h-20 w-20 rounded-full bg-primary/20 mb-4" />
					<div className="h-4 w-48 bg-muted rounded mb-2" />
					<div className="h-3 w-32 bg-muted rounded" />
				</div>
			</div>
		);
	}

	if (gymnast === null) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
				<User className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
				<h1 className="text-2xl font-bold mb-2">Athlète non trouvé</h1>
				<p className="text-muted-foreground mb-6">
					Le profil que vous recherchez n'existe pas ou a été supprimé.
				</p>
				<Button onClick={() => router.back()}>Retour</Button>
			</div>
		);
	}

	// Group scores by competition
	const scoresByCompetition = gymnast.scores.reduce(
		(acc: Record<string, CompetitionGroup>, score: AthleteScore) => {
			if (!acc[score.competitionName]) {
				acc[score.competitionName] = {
					name: score.competitionName,
					date: score.competitionDate,
					scores: [],
				};
			}
			const group = acc[score.competitionName];
			if (group) {
				group.scores.push(score);
			}
			return acc;
		},
		{},
	);

	const competitions = Object.values(scoresByCompetition).sort(
		(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
	);

	return (
		<div className="min-h-screen bg-background">
			<div className="max-w-4xl mx-auto px-4 py-8">
				<Button
					variant="ghost"
					className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
					onClick={() => router.back()}
				>
					<ChevronLeft className="h-4 w-4 mr-1" /> Retour
				</Button>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					{/* Profile Header */}
					<Card className="mb-8 border-none bg-primary/5 shadow-none overflow-hidden relative">
						<div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
							<User className="h-32 w-32" />
						</div>
						<CardContent className="pt-8">
							<div className="flex flex-col md:flex-row items-center gap-6">
								<div className="h-24 w-24 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
									<span className="text-4xl font-bold">
										{gymnast.firstName[0]}
										{gymnast.lastName[0]}
									</span>
								</div>
								<div className="text-center md:text-left flex-1">
									<div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
										<h1 className="text-3xl font-bold">
											{gymnast.firstName} {gymnast.lastName}
										</h1>
										<Badge variant="outline" className="bg-background/50">
											{gymnast.categoryName}
										</Badge>
									</div>
									<div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-muted-foreground">
										<div className="flex items-center gap-1">
											<MapPin className="h-4 w-4" />
											{gymnast.clubName}
										</div>
										<div className="flex items-center gap-1">
											<Calendar className="h-4 w-4" />
											Né(e) en {gymnast.birthYear}
										</div>
										<div className="flex items-center gap-1">
											<Award className="h-4 w-4" />
											{gymnast.gender === "M" ? "Masculin" : "Féminin"}
										</div>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<h2 className="text-xl font-bold mb-4 flex items-center gap-2">
						<Trophy className="h-5 w-5 text-amber-500" /> Historique des
						compétitions
					</h2>

					{competitions.length === 0 ? (
						<Card className="border-dashed">
							<CardContent className="py-12 text-center text-muted-foreground">
								Aucun résultat enregistré pour le moment.
							</CardContent>
						</Card>
					) : (
						<div className="space-y-6">
							{competitions.map((comp, idx) => (
								<motion.div
									key={comp.name}
									initial={{ opacity: 0, x: -10 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ delay: idx * 0.1 }}
								>
									<Card>
										<CardHeader className="pb-3">
											<div className="flex justify-between items-start">
												<div>
													<CardTitle className="text-lg">{comp.name}</CardTitle>
													<p className="text-sm text-muted-foreground">
														{new Date(comp.date).toLocaleDateString("fr-FR", {
															day: "numeric",
															month: "long",
															year: "numeric",
														})}
													</p>
												</div>
											</div>
										</CardHeader>
										<CardContent>
											<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
												{comp.scores.map((score) => (
													<div
														key={score._id}
														className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-transparent hover:border-primary/20 transition-colors"
													>
														<div className="h-8 w-8 relative shrink-0">
															<Image
																src={`/icons/icon_${(score.apparatus ?? "default").toLowerCase()}.svg`}
																alt={score.apparatus}
																fill
																className="object-contain"
															/>
														</div>
														<div className="min-w-0">
															<p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider leading-none mb-1">
																{score.apparatus}
															</p>
															<p className="text-lg font-black leading-none">
																{score.average.toFixed(2)}
															</p>
														</div>
													</div>
												))}
											</div>
										</CardContent>
									</Card>
								</motion.div>
							))}
						</div>
					)}
				</motion.div>
			</div>
		</div>
	);
}
