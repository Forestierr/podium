"use client";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { Header } from "~/components/Header";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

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

	if (competition === undefined) {
		return <div className="text-black">Loading...</div>;
	}

	return (
		<div>
			<Card className="hover:shadow-md transition-shadow text-black mb-4">
				<CardHeader>
					<div className="flex justify-between items-start">
						<div>
							<CardTitle className="text-xl">
								{competition?.name ?? ""}
							</CardTitle>
							<div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
								<div className="flex items-center space-x-1">
									<Calendar className="w-4 h-4" />
									<span>
										{competition
											? new Date(competition.startDate).toLocaleDateString(
													"fr-FR",
													{
														weekday: "long",
														year: "numeric",
														month: "long",
														day: "numeric",
													},
												)
											: ""}
									</span>
								</div>
								<div className="flex items-center space-x-1">
									<MapPin className="w-4 h-4" />
									<span>{competition?.location ?? ""}</span>
								</div>
							</div>
						</div>
						<Badge
							className={
								competition
									? getStatusColor(
											getStatus(competition.startDate, competition.endDate),
										)
									: getStatusColor("")
							}
						>
							{competition
								? getStatus(competition.startDate, competition.endDate)
								: ""}
						</Badge>
					</div>
					<CardContent className="" />
				</CardHeader>
			</Card>
			<Card className="hover:shadow-md transition-shadow text-black">
				<CardHeader>
					<CardTitle className="text-xl">Informations</CardTitle>
					<CardContent className="pt-2">
						{competition && (
							<>
								<Button
									className="mr-2 border"
									disabled={
										getStatus(competition.startDate, competition.endDate) !==
										"En cours"
									}
								>
									<Link href={`/competition/${competition._id}/live`}>
										Voir le live
									</Link>
								</Button>
								<Button className="mr-2 border">
									<Link href={`/competition/${competition._id}/result`}>
										Voir les résultats
									</Link>
								</Button>
								<Button className="mr-2 border">
									<Link href={`/competition/${competition._id}/schedule`}>
										Horaires
									</Link>
								</Button>
							</>
						)}
					</CardContent>
				</CardHeader>
			</Card>
		</div>
	);
}
