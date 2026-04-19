"use client";
import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import Image from "next/image";
import React, { useState } from "react";

import type { Doc, Id } from "convex/_generated/dataModel";
import { motion } from "framer-motion";
import {
	ChevronDown,
	ChevronUp,
	Medal,
	RefreshCw,
	Star,
	Trophy,
	X,
} from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);

	const [openCards, setOpenCards] = useState<Record<number, boolean>>({});
	const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");

	const toggleCard = (cardIndex: number) => {
		setOpenCards((prevState) => ({
			...prevState,
			[cardIndex]: !prevState[cardIndex],
		}));
	};

	const getRankColor = (rank: number) => {
		switch (rank) {
			case 1:
				return "text-yellow-600 bg-yellow-100";
			case 2:
				return "text-gray-600 bg-gray-100";
			case 3:
				return "text-orange-600 bg-orange-100";
			default:
				return "text-blue-600 bg-blue-100";
		}
	};

	const getRankIcon = (rank: number) => {
		if (rank > 3) return <span className="font-bold">{rank}</span>;
		return <Medal className="w-5 h-5" />;
	};

	const scoreColors: Record<string, string> = {
		sol: "text-red-600",
		saut: "text-blue-600",
		barres: "text-purple-600",
		poutre: "text-green-600",
	};

	// Querys
	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	const availableResults = useQuery(api.results.availableResults, {
		competitionId: id as Id<"competition">,
	});

	const categoryResults = useQuery(api.results.allResults, {
		competitionId: id as Id<"competition">,
	});

	if (competition === undefined || categoryResults === undefined) {
		return (
			<div className="flex items-center justify-center min-h-[50vh]">
				<div className="animate-pulse flex flex-col items-center">
					<div className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
					<div className="h-4 w-48 bg-muted rounded mb-2" />
				</div>
			</div>
		);
	}

	return (
		<div>
			<div className="space-y-6 mb-5">
				<div className="flex justify-between items-center">
					<div>
						<h1 className="text-3xl font-bold text-primary dark:text-primary-400 mb-1">
							Résultats
						</h1>
						<p className="text-1xl">{competition?.name}</p>
					</div>
					<Select
						value={selectedCategoryId}
						onValueChange={setSelectedCategoryId}
					>
						<SelectTrigger className="w-48">
							<SelectValue placeholder="Catégorie" />
						</SelectTrigger>
						<SelectContent className="w-48 text-foreground dark:text-foreground bg-background dark:bg-background">
							<SelectItem value="all">Toutes les catégories</SelectItem>
							{availableResults?.map(
								(result: { category?: Doc<"category"> | null }) => (
									<SelectItem
										key={result.category?._id || "no-category"}
										value={result.category?._id || "no-category"}
									>
										{result.category?.name || "Sans catégorie"}
									</SelectItem>
								),
							)}
						</SelectContent>
					</Select>
				</div>
			</div>

			{categoryResults.length === 0 ? (
				<div className="flex flex-col items-center justify-center py-20 text-center">
					<Trophy className="w-20 h-20 text-muted-foreground mb-4 opacity-20" />
					<h2 className="text-2xl font-semibold">Aucun résultat publié</h2>
					<p className="text-muted-foreground max-w-md mx-auto">
						Les résultats officiels seront affichés ici une fois qu'ils auront
						été validés par les organisateurs.
					</p>
				</div>
			) : (
				categoryResults
					.filter(
						(result) =>
							selectedCategoryId === "all" ||
							result.category?._id === selectedCategoryId,
					)
					.map(
						(
							result: { category?: Doc<"category"> | null; results: any[] },
							index: number,
						) => (
							<Card className="mb-8" key={result?.category?._id || index}>
								<CardHeader
									className="flex flex-row items-center justify-between pb-5 cursor-pointer"
									onClick={() => toggleCard(index)}
								>
									<CardTitle>Résultats des {result?.category?.name}</CardTitle>
									<ChevronDown className={"transition-transform"} />
								</CardHeader>
								{openCards[index] && (
									<CardContent className="space-y-6">
										<div className="flex justify-center items-end space-x-10 mb-14">
											{[
												result.results[1], // 2 on left
												result.results[0], // 1 in center
												result.results[2], // 3 on right
											].map((gymnast, i) => (
												<motion.div
													key={gymnast?.rank ?? i}
													initial={{ opacity: 0, y: 30 }}
													animate={{ opacity: 1, y: 0 }}
													transition={{ delay: i * 0.2 }}
													className="flex flex-col items-center"
													style={{
														// 1 is higher
														marginBottom: i === 1 ? "0px" : "-32px", // centre plus haut
													}}
												>
													<div
														className={`w-14 h-14 rounded-full flex items-center justify-center ${getRankColor(gymnast?.rank)}`}
													>
														{getRankIcon(gymnast?.rank)}
													</div>
													<p className="font-semibold mt-2 text-center">
														{gymnast?.lastName} {gymnast?.firstName}
													</p>
													<p className="text-sm text-muted-foreground dark:text-muted-foreground text-center">
														{gymnast?.club}
													</p>
													<p className="text-xl font-bold text-primary mt-1 text-center">
														{gymnast?.total.toFixed(2)}
													</p>
												</motion.div>
											))}
										</div>

										<div className="hidden sm:grid grid-cols-20 gap-4 w-full p-4 text-sm font-medium text-foreground dark:text-foreground border-b pb-2 mb-4 sticky top-0 bg-background dark:bg-background z-10">
											<p>Dist</p>
											<p>Rang</p>
											<p className="col-span-4">Nom</p>
											<p className="col-span-4">Société</p>
											<p>Année</p>
											<Image
												src="/icons/icon_ab.svg"
												alt="Scores"
												width={35}
												height={35}
												className="mx-auto col-start-15"
											/>
											<Image
												src="/icons/icon_re.svg"
												alt="Scores"
												width={35}
												height={35}
												className="mx-auto"
											/>
											<Image
												src="/icons/icon_st.svg"
												alt="Scores"
												width={35}
												height={35}
												className="mx-auto"
											/>
											<Image
												src="/icons/icon_sol.svg"
												alt="Scores"
												width={35}
												height={35}
												className="mx-auto"
											/>
											<p className="col-span-2 col-start-19 text-center">
												Total
											</p>
										</div>

										<div className="space-y-3">
											{result.results.map(
												(
													gymnast: {
														rank: number;
														lastName: string;
														firstName: string;
														club: string;
														birthYear: number;
														scores: { apparatus: string; average?: number }[];
														total: number;
													},
													i: number,
												) => (
													<motion.div
														key={gymnast?.rank ?? i}
														initial={{ opacity: 0, x: 30 }}
														animate={{ opacity: 1, x: 0 }}
														transition={{ delay: i * 0.15 }}
														className="p-4 bg-muted rounded-lg hover:shadow-md"
													>
														<div className="flex flex-col space-y-3 sm:space-y-0 sm:grid sm:grid-cols-20 sm:gap-4 w-full items-center">
															{/* Ligne 1 sur Mobile / Partie gauche sur Desktop */}
															<div className="flex flex-col sm:flex-row sm:items-center justify-between w-full sm:contents gap-1">
																<div className="flex items-center gap-3 sm:contents">
																	<div className="flex items-center gap-2 sm:contents">
																		<div className="w-8 sm:w-auto text-xs font-bold text-primary sm:col-span-1">
																			{i === 0 && <p>OR</p>}
																			{i === 1 && <p>AG</p>}
																			{i === 2 && <p>BR</p>}
																			{i > 2 &&
																				i <=
																					Math.ceil(
																						result.results.length * 0.3,
																					) && <p>Dist.</p>}
																		</div>
																		<p className="font-bold sm:font-normal w-6 sm:w-auto sm:col-span-1">
																			{gymnast?.rank}
																		</p>
																		<p className="font-semibold sm:col-span-4">
																			{gymnast?.lastName} {gymnast?.firstName}
																		</p>
																	</div>
																</div>
																<div className="flex items-center gap-2 sm:contents justify-between sm:justify-start">
																	<p className="text-sm text-muted-foreground sm:col-span-4">
																		{gymnast?.club}
																	</p>
																	<p className="text-sm text-muted-foreground sm:col-span-1">
																		{gymnast?.birthYear}
																	</p>
																</div>
															</div>

															{/* Ligne 2 sur Mobile / Partie droite sur Desktop */}
															<div className="flex items-center justify-between w-full sm:contents border-t sm:border-0 pt-2 sm:pt-0 mt-1 sm:mt-0">
																<div className="flex justify-between flex-1 sm:contents gap-1">
																	<div className="flex flex-col items-center sm:block sm:col-start-15">
																		<span className="sm:hidden text-[10px] uppercase text-muted-foreground">
																			AB
																		</span>
																		<p className="text-sm sm:text-base">
																			{gymnast.scores
																				.find((s: any) => s.apparatus === "AB")
																				?.average?.toFixed(2) || "0.00"}
																		</p>
																	</div>
																	<div className="flex flex-col items-center sm:block sm:col-span-1">
																		<span className="sm:hidden text-[10px] uppercase text-muted-foreground">
																			RE
																		</span>
																		<p className="text-sm sm:text-base">
																			{gymnast.scores
																				.find((s: any) => s.apparatus === "RE")
																				?.average?.toFixed(2) || "0.00"}
																		</p>
																	</div>
																	<div className="flex flex-col items-center sm:block sm:col-span-1">
																		<span className="sm:hidden text-[10px] uppercase text-muted-foreground">
																			ST
																		</span>
																		<p className="text-sm sm:text-base">
																			{gymnast.scores
																				.find((s: any) => s.apparatus === "ST")
																				?.average?.toFixed(2) || "0.00"}
																		</p>
																	</div>
																	<div className="flex flex-col items-center sm:block sm:col-span-1">
																		<span className="sm:hidden text-[10px] uppercase text-muted-foreground">
																			SOL
																		</span>
																		<p className="text-sm sm:text-base">
																			{gymnast.scores
																				.find((s: any) => s.apparatus === "SOL")
																				?.average?.toFixed(2) || "0.00"}
																		</p>
																	</div>
																</div>
																<p className="text-xl font-bold text-primary sm:col-span-2 sm:col-start-19 text-right ml-4">
																	{gymnast.total?.toFixed(2)}
																</p>
															</div>
														</div>
													</motion.div>
												),
											)}
										</div>
									</CardContent>
								)}
							</Card>
						),
					)
			)}
		</div>
	);
}
