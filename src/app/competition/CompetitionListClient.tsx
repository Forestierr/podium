"use client";
import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import {
	ArrowRight,
	Calendar,
	ChevronRight,
	MapPin,
	Search,
	Trophy,
	Users,
} from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { Footer } from "~/components/Footer";
import GymnastCard from "~/components/GymnastCard";
import { Header } from "~/components/Header";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "~/components/ui/accordion";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";

export default function CompetitionListClient() {
	const [athleteSearch, setAthleteSearch] = useState("");

	const getStatusColor = (status: string) => {
		switch (status) {
			case "En cours":
				return "bg-green-100 text-green-800 border-green-200";
			case "À venir":
				return "bg-blue-100 text-blue-800 border-blue-200";
			case "Terminée":
				return "bg-gray-100 text-gray-800 border-gray-200";
			default:
				return "bg-gray-100 text-gray-800 border-gray-200";
		}
	};

	const getStatus = React.useCallback((startDate: string, endDate: string) => {
		const now = new Date();
		const start = new Date(startDate);
		const end = new Date(endDate);
		end.setHours(23, 59, 59, 999);

		if (now < start) return "À venir";
		if (now > end) return "Terminée";
		return "En cours";
	}, []);

	const competitions = useQuery(api.competitions.listCompetitions);
	const gymnasts = useQuery(api.gymnast.listGymnasts);

	const { upcoming, past } = React.useMemo(() => {
		if (!competitions) return { upcoming: [], past: [] };

		const now = new Date();
		const sorted = [...competitions].sort(
			(a, b) =>
				new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
		);

		return {
			upcoming: sorted.filter((comp) => {
				const end = new Date(comp.endDate);
				end.setHours(23, 59, 59, 999);
				return end >= now;
			}),
			past: sorted.filter((comp) => {
				const end = new Date(comp.endDate);
				end.setHours(23, 59, 59, 999);
				return end < now;
			}),
		};
	}, [competitions]);

	const filteredGymnasts = React.useMemo(() => {
		if (!gymnasts) return [];
		return gymnasts
			.filter((g) =>
				`${g.firstName} ${g.lastName}`
					.toLowerCase()
					.includes(athleteSearch.toLowerCase()),
			)
			.slice(0, 6);
	}, [gymnasts, athleteSearch]);

	const latestResults = React.useMemo(() => {
		if (!competitions) return [];
		return [...competitions]
			.filter((comp) => getStatus(comp.startDate, comp.endDate) === "Terminée")
			.sort(
				(a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime(),
			)
			.slice(0, 5);
	}, [competitions, getStatus]);

	if (competitions === undefined) {
		return (
			<div className="space-y-4">
				<Header />
				<div className="flex items-center justify-center min-h-[50vh]">
					<div className="animate-pulse flex flex-col items-center">
						<div className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
						<div className="h-4 w-48 bg-muted rounded mb-2" />
					</div>
				</div>
				<Footer />
			</div>
		);
	}

	return (
		<div className="space-y-4 bg-background">
			<Header />
			<main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 min-h-screen">
				<h1 className="sr-only">
					Calendrier et Résultats des Compétitions de Gymnastique
				</h1>
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* Main Content */}
					<div className="lg:col-span-2 space-y-12">
						{/* Upcoming Competitions */}
						<section>
							<div className="flex items-center space-x-2 mb-6">
								<Calendar className="w-6 h-6 text-muted-foreground" />
								<h2 className="text-2xl font-bold tracking-tight">
									Compétitions à venir
								</h2>
							</div>

							{upcoming.length === 0 ? (
								<Card className="bg-white/50 border-dashed py-10 text-center">
									<CardContent>
										<p className="text-muted-foreground">
											Aucune compétition à venir pour le moment.
										</p>
									</CardContent>
								</Card>
							) : (
								<div className="space-y-4">
									{upcoming.map((competition) => (
										<Link
											key={competition._id}
											href={`/competition/${competition._id}`}
											className="block group"
										>
											<Card className="group-hover:shadow-md transition-all border-gray-200 overflow-hidden">
												<CardHeader className="p-6">
													<div className="flex justify-between items-start">
														<div className="space-y-1">
															<CardTitle className="text-xl group-hover:text-primary transition-colors">
																{competition.name}
															</CardTitle>
															<div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
																<div className="flex items-center space-x-1">
																	<Calendar className="w-4 h-4" />
																	<span>
																		{new Date(
																			competition.startDate,
																		).toLocaleDateString("fr-FR", {
																			day: "numeric",
																			month: "long",
																			year: "numeric",
																		})}
																	</span>
																</div>
																<div className="flex items-center space-x-1">
																	<MapPin className="w-4 h-4" />
																	<span>{competition.location}</span>
																</div>
															</div>
														</div>
														<Badge
															className={getStatusColor(
																getStatus(
																	competition.startDate,
																	competition.endDate,
																),
															)}
														>
															{getStatus(
																competition.startDate,
																competition.endDate,
															)}
														</Badge>
													</div>
												</CardHeader>
											</Card>
										</Link>
									))}
								</div>
							)}
						</section>

						{/* Past Competitions Accordion */}
						{past.length > 0 && (
							<section>
								<div className="flex items-center space-x-2 mb-4">
									<Trophy className="w-5 h-5 text-muted-foreground" />
									<h3 className="text-xl font-semibold">
										Compétitions passées
									</h3>
								</div>
								<Accordion
									type="single"
									collapsible
									className="bg-background rounded-xl border border-gray-200 px-6"
								>
									<AccordionItem
										value="past-competitions"
										className="border-none"
									>
										<AccordionTrigger className="text-muted-foreground hover:no-underline py-4">
											Voir l&apos;historique des compétitions ({past.length})
										</AccordionTrigger>
										<AccordionContent>
											<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
												{past.map((comp) => (
													<Link
														key={comp._id}
														href={`/competition/${comp._id}`}
														className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-background border border-transparent"
													>
														<div className="truncate pr-4">
															<p className="font-medium truncate">
																{comp.name}
															</p>
															<p className="text-xs text-muted-foreground">
																{new Date(comp.startDate).getFullYear()} •{" "}
																{comp.location}
															</p>
														</div>
														<ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
													</Link>
												))}
											</div>
										</AccordionContent>
									</AccordionItem>
								</Accordion>
							</section>
						)}

						{/* Athletes Section */}
						<section className="space-y-6">
							<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
								<div className="flex items-center space-x-2">
									<Users className="w-6 h-6 text-muted-foreground" />
									<h2 className="text-2xl font-bold tracking-tight">
										Athlètes
									</h2>
								</div>
								<div className="relative max-w-sm w-full">
									<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
									<Input
										placeholder="Rechercher un athlète..."
										className="pl-10"
										value={athleteSearch}
										onChange={(e) => setAthleteSearch(e.target.value)}
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								{filteredGymnasts.map((gymnast) => (
									<Link key={gymnast._id} href={`/athlete/${gymnast._id}`}>
										<GymnastCard
											_id={gymnast._id}
											_creationTime={gymnast._creationTime}
											firstName={gymnast.firstName}
											lastName={gymnast.lastName}
											club={gymnast.clubName}
											category={gymnast.categoryName}
											birthYear={gymnast.birthYear}
											gender={gymnast.gender}
											clubId={gymnast.clubId}
											categoryId={gymnast.categoryId}
										/>
									</Link>
								))}
							</div>

							{gymnasts && gymnasts.length > 6 && !athleteSearch && (
								<div className="text-center pt-4">
									<p className="text-sm text-muted-foreground">
										Affichage des 6 premiers athlètes sur {gymnasts.length}.
										Utilisez la recherche pour en trouver d&apos;autres.
									</p>
								</div>
							)}
						</section>
					</div>

					{/* Sidebar */}
					<aside className="space-y-8">
						<Card className="bg-background border-gray-200">
							<CardHeader>
								<CardTitle className="text-lg flex items-center gap-2">
									<Trophy className="w-5 h-5 text-muted-foreground" />
									Derniers résultats
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{latestResults.length === 0 ? (
									<p className="text-sm text-muted-foreground italic">
										Aucun résultat disponible.
									</p>
								) : (
									latestResults.map((comp) => (
										<Link
											key={comp._id}
											href={`/competition/${comp._id}`}
											className="flex flex-col p-3 rounded-lg bg-muted transition-colors border border-transparent hover:border-gray-100"
										>
											<span className="font-medium text-sm line-clamp-1">
												{comp.name}
											</span>
											<span className="text-xs text-muted-foreground mt-1">
												Résultats complets disponibles
											</span>
											<div className="flex items-center text-xs text-primary mt-2 font-medium">
												Consulter <ArrowRight className="w-3 h-3 ml-1" />
											</div>
										</Link>
									))
								)}
							</CardContent>
						</Card>

						{/* Quick Links / Info Card */}
						<Card className="bg-primary/5 border-primary/10 overflow-hidden">
							<div className="bg-primary p-4 text-white">
								<h3 className="font-bold flex items-center gap-2">
									<Users className="w-5 h-5" />
									Le saviez-vous ?
								</h3>
							</div>
							<CardContent className="p-4">
								<p className="text-sm text-foreground leading-relaxed">
									Vous pouvez suivre les scores en direct pour chaque
									compétition en cours. Cliquez sur une compétition &quot;En
									cours&quot; pour voir les performances en temps réel !
								</p>
							</CardContent>
						</Card>
					</aside>
				</div>
			</main>
			<Footer />
		</div>
	);
}
