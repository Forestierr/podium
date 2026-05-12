"use client";
import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import { Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export default function CompetitionListClient() {
	const getStatusColor = (status: string) => {
		switch (status) {
			case "En cours":
				return "bg-green-100 text-green-800";
			case "À venir":
				return "bg-blue-100 text-blue-800";
			case "Terminée":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatus = (startDate: string, endDate: string) => {
		const now = new Date();
		const start = new Date(startDate);
		const end = new Date(endDate);

		if (now < start) return "À venir";
		if (now > end) return "Terminée";
		return "En cours";
	};

	const competitions = useQuery(api.competitions.listCompetitions);

	const sortedCompetitions = React.useMemo(() => {
		if (!competitions) return [];

		const now = new Date();

		return [...competitions]
			.map((comp) => {
				const start = new Date(comp.startDate);
				const end = new Date(comp.endDate);
				let statusRank = 0; // 0: Active, 1: Upcoming, 2: Past

				if (now < start) {
					statusRank = 1;
				} else if (now > end) {
					statusRank = 2;
				} else {
					statusRank = 0;
				}

				return { ...comp, statusRank, startTimestamp: start.getTime() };
			})
			.sort((a, b) => {
				if (a.statusRank !== b.statusRank) {
					return a.statusRank - b.statusRank;
				}
				return b.startTimestamp - a.startTimestamp;
			});
	}, [competitions]);

	return (
		<div className="space-y-4">
			<Header />
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-screen">
				{competitions === undefined ? (
					<div className="flex items-center justify-center min-h-[50vh]">
						<div className="animate-pulse flex flex-col items-center">
							<div className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
							<div className="h-4 w-48 bg-muted rounded mb-2" />
						</div>
					</div>
				) : sortedCompetitions.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-20 text-center">
						<Calendar className="w-20 h-20 text-muted-foreground mb-4 opacity-20" />
						<h2 className="text-2xl font-semibold">Aucune compétition</h2>
						<p className="text-muted-foreground max-w-md mx-auto">
							Il n&apos;y a aucune compétition prévue pour le moment. Revenez
							bientôt pour découvrir les prochains événements !
						</p>
					</div>
				) : (
					sortedCompetitions.map((competition) => (
						<Card
							key={competition._id}
							className="hover:shadow-md transition-shadow text-black mb-4"
						>
							<Link
								key={competition._id}
								href={`/competition/${competition._id}`}
								className="no-underline"
							>
								<CardHeader>
									<div className="flex justify-between items-start">
										<div>
											<CardTitle className="text-xl">
												{competition.name}
											</CardTitle>
											<div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
												<div className="flex items-center space-x-1">
													<Calendar className="w-4 h-4" />
													<span>
														{new Date(competition.startDate).toLocaleDateString(
															"fr-FR",
															{
																weekday: "long",
																year: "numeric",
																month: "long",
																day: "numeric",
															},
														)}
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
												getStatus(competition.startDate, competition.endDate),
											)}
										>
											{getStatus(competition.startDate, competition.endDate)}
										</Badge>
									</div>
									<CardContent />
								</CardHeader>
							</Link>
						</Card>
					))
				)}
			</div>
			<Footer />
		</div>
	);
}
