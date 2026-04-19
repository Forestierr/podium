"use client";
import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import Image from "next/image";
import React, { useState } from "react";

import type { Id } from "convex/_generated/dataModel";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

interface LiveResult {
	_id: string;
	_creationTime: number;
	apparatus?: string | null;
	average: number;
	gymnast?: {
		firstName: string;
		lastName: string;
	} | null;
	category?: string | null;
	club?: string | null;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const [limit, setLimit] = useState(20);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	const liveResults = useQuery(api.results.liveResults, {
		competitionId: id as Id<"competition">,
		numberOfResults: limit,
	});

	if (competition === undefined || liveResults === undefined) {
		return (
			<div className="flex items-center justify-center min-h-[50vh]">
				<div className="animate-pulse flex flex-col items-center">
					<div className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
					<div className="h-4 w-48 bg-muted rounded mb-2" />
				</div>
			</div>
		);
	}
	if (competition === null) {
		return <div className="text-destructive">Compétition non trouvée.</div>;
	}

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center text-foreground dark:text-foreground">
				<div>
					<h1 className="text-3xl text-primary font-bold">
						Résultats en temps réel
					</h1>
					<p className="text-2xl">{competition.name}</p>
				</div>
				<div className="flex items-center space-x-2 text-sm text-muted-foreground">
					<RefreshCw className="w-4 h-4 animate-spin" />
					<span>Mise à jour automatique</span>
				</div>
			</div>

			<Card className="hover:shadow-md transition-shadow">
				<CardHeader>
					<CardTitle className="flex items-center justify-between space-x-2">
						<div className="flex items-center space-x-2">
							<div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
							<span>Derniers résultats</span>
						</div>

						<Select
							value={limit.toString()}
							onValueChange={(v) => setLimit(Number(v))}
						>
							<SelectTrigger className="w-24">
								<SelectValue placeholder="Nombre" />
							</SelectTrigger>
							<SelectContent className="w-24 text-foreground dark:text-foreground bg-background dark:bg-background">
								<SelectItem value="5">5</SelectItem>
								<SelectItem value="10">10</SelectItem>
								<SelectItem value="20">20</SelectItem>
								<SelectItem value="50">50</SelectItem>
							</SelectContent>
						</Select>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-3">
						{liveResults.length === 0 ? (
							<div className="flex flex-col items-center justify-center py-12 text-center">
								<RefreshCw className="w-16 h-16 text-muted-foreground mb-4 opacity-20" />
								<h2 className="text-xl font-semibold">Aucun résultat</h2>
								<p className="text-muted-foreground">
									Les résultats apparaîtront ici dès qu'ils seront publiés.
								</p>
							</div>
						) : (
							liveResults.map((result: LiveResult, index: number) => (
								<motion.div
									key={result._id}
									initial={{ opacity: 0, y: 15 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: index * 0.1 }}
									className="flex items-center justify-between p-3 bg-accent rounded-lg"
								>
									<div className="flex items-center space-x-4">
										<div>
											<Image
												src={`/icons/icon_${(result.apparatus ?? "default").toLowerCase()}.svg`}
												alt={result.apparatus ?? "Appareil"}
												width={30}
												height={30}
												className="inline-block mr-4"
											/>
										</div>
										<p className="font-medium">
											{result.gymnast?.lastName} {result.gymnast?.firstName}
										</p>
										<p className="text-sm text-muted-foreground">
											{result.category}
										</p>
										<p className="text-sm text-muted-foreground">
											{result.club}
										</p>
									</div>
									<div className="flex items-center space-x-3">
										<div className="text-right">
											<p className="font-bold text-lg">
												{result.average.toFixed(2)}
											</p>
											<p className="text-xs text-muted-foreground">
												{new Date(result._creationTime).toLocaleTimeString(
													"fr-FR",
													{ hour: "2-digit", minute: "2-digit" },
												)}
											</p>
										</div>
									</div>
								</motion.div>
							))
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
