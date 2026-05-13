"use client";

import { motion } from "framer-motion";
import {
	Award,
	Calendar,
	ChevronLeft,
	MapPin,
	Trophy,
	User,
	Building2,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Separator } from "~/components/ui/separator";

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

export default function AthleteProfileClient({
	athlete_id,
}: { athlete_id: Id<"gymnast"> }) {
	const router = useRouter();

	const gymnast = useQuery(api.gymnast.getGymnastDetails, {
		gymnastId: athlete_id,
	});

	if (gymnast === undefined) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-gray-50/50">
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
			<div className="flex flex-col items-center justify-center min-h-screen p-4 text-center bg-gray-50/50">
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
		<div className="min-h-screen bg-gray-50/50">
			<div className="max-w-4xl mx-auto px-4 py-8">
				<Button
					variant="ghost"
					className="mb-6 -ml-2 text-muted-foreground hover:text-foreground transition-colors"
					onClick={() => router.push("/competition")}
				>
					<ChevronLeft className="h-4 w-4 mr-1" /> Retour aux compétitions
				</Button>

				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
					className="space-y-8"
				>
					{/* Profile Header & Info Section */}
					<Card className="border-none shadow-sm overflow-hidden bg-white">
						<CardContent className="p-0">
							<div className="bg-primary/5 p-8 flex flex-col md:flex-row items-center gap-8 border-b">
								<div className="h-32 w-32 rounded-3xl bg-white flex items-center justify-center text-primary shadow-sm border-4 border-white">
									<span className="text-5xl font-black">
										{gymnast.firstName[0]}
										{gymnast.lastName[0]}
									</span>
								</div>
								<div className="text-center md:text-left flex-1 space-y-4">
									<div className="space-y-1">
										<div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
											<h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
												{gymnast.firstName} {gymnast.lastName}
											</h1>
											<Badge variant="secondary" className="px-3 py-1 text-sm font-semibold">
												{gymnast.categoryName}
											</Badge>
										</div>
										<p className="text-lg text-muted-foreground font-medium">
											Gymnaste de compétition
										</p>
									</div>

									<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
										<div className="flex items-center gap-3 text-gray-700 bg-white/50 p-2 rounded-lg">
											<div className="p-2 bg-blue-50 rounded-md text-blue-600">
												<Building2 className="h-4 w-4" />
											</div>
											<div className="flex flex-col">
												<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Société / Club</span>
												<span className="font-semibold">{gymnast.clubName}</span>
											</div>
										</div>
										<div className="flex items-center gap-3 text-gray-700 bg-white/50 p-2 rounded-lg">
											<div className="p-2 bg-amber-50 rounded-md text-amber-600">
												<Calendar className="h-4 w-4" />
											</div>
											<div className="flex flex-col">
												<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Année de naissance</span>
												<span className="font-semibold">{gymnast.birthYear}</span>
											</div>
										</div>
										<div className="flex items-center gap-3 text-gray-700 bg-white/50 p-2 rounded-lg">
											<div className="p-2 bg-purple-50 rounded-md text-purple-600">
												<Award className="h-4 w-4" />
											</div>
											<div className="flex flex-col">
												<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Sexe</span>
												<span className="font-semibold">{gymnast.gender === "M" ? "Masculin" : "Féminin"}</span>
											</div>
										</div>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Results Section */}
					<div className="space-y-6">
						<div className="flex items-center justify-between">
							<h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
								<Trophy className="h-6 w-6 text-amber-500" /> 
								Palmarès & Résultats
							</h2>
							<div className="text-sm font-medium text-muted-foreground">
								{competitions.length} compétition{competitions.length > 1 ? 's' : ''} enregistrée{competitions.length > 1 ? 's' : ''}
							</div>
						</div>

						{competitions.length === 0 ? (
							<Card className="border-dashed bg-white">
								<CardContent className="py-16 text-center">
									<Trophy className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
									<p className="text-muted-foreground font-medium">Aucun résultat enregistré pour le moment.</p>
								</CardContent>
							</Card>
						) : (
							<div className="space-y-8">
								{competitions.map((comp, idx) => (
									<motion.div
										key={comp.name}
										initial={{ opacity: 0, x: -10 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: idx * 0.1 }}
									>
										<Card className="overflow-hidden bg-white shadow-sm border-gray-200">
											<CardHeader className="bg-gray-50/50 border-b px-6 py-4">
												<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
													<div className="space-y-1">
														<CardTitle className="text-xl font-bold text-gray-900">{comp.name}</CardTitle>
														<div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
															<Calendar className="h-3.5 w-3.5" />
															{new Date(comp.date).toLocaleDateString("fr-FR", {
																day: "numeric",
																month: "long",
																year: "numeric",
															})}
														</div>
													</div>
													<Badge variant="outline" className="w-fit bg-white">
														Saison {new Date(comp.date).getFullYear()}
													</Badge>
												</div>
											</CardHeader>
											<CardContent className="p-6">
												<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
													{comp.scores.map((score) => (
														<div
															key={score._id}
															className="relative group p-4 rounded-2xl bg-gray-50 hover:bg-white hover:shadow-md border border-transparent hover:border-gray-100 transition-all duration-300"
														>
															<div className="flex flex-col items-center text-center space-y-3">
																<div className="h-12 w-12 relative grayscale group-hover:grayscale-0 transition-all duration-300">
																	<Image
																		src={`/icons/icon_${(score.apparatus ?? "default").toLowerCase()}.svg`}
																		alt={score.apparatus}
																		fill
																		className="object-contain"
																	/>
																</div>
																<div className="space-y-1">
																	<p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
																		{score.apparatus}
																	</p>
																	<p className="text-2xl font-black text-gray-900 tabular-nums">
																		{score.average.toFixed(2)}
																	</p>
																</div>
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
					</div>
				</motion.div>
			</div>
		</div>
	);
}
