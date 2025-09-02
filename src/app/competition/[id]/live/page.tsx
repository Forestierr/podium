"use client";
import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import Image from "next/image";
import React, { useState } from "react";

import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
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
	const [limit, setLimit] = useState(20);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id as any,
	});

	const liveResults = useQuery(api.results.liveResults, {
		competitionId: id as any,
		numberOfResults: limit,
	});

	// TODO: Connection simulation for demo purpose
	const isConnected = true;

	if (competition === undefined) {
		return <div className="text-black">Loading...</div>;
	}
	if (competition === null) {
		return <div className="text-black">Compétition non trouvée.</div>;
	}

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center text-black">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">
						Résultats en temps réel
					</h1>
					<p className="text-2xl">{competition.name}</p>
				</div>
				<div className="flex items-center space-x-2 text-sm text-muted-foreground">
					<RefreshCw className="w-4 h-4 animate-spin" />
					<span>Mise à jour automatique</span>
				</div>
			</div>

			<Card className="hover:shadow-md transition-shadow text-black">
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
							<SelectContent className="w-24 text-black bg-white">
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
						{!liveResults || liveResults.length === 0 ? (
							<div className="text-center text-muted-foreground">
								{isConnected
									? "Aucun résultat disponible pour le moment."
									: "Connectez-vous pour voir les résultats en temps réel."}
							</div>
						) : null}
						{liveResults?.map((result, index) => (
							<motion.div
								key={result._id}
								initial={{ opacity: 0, y: 15 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: index * 0.1 }}
								className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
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
									<p className="text-sm text-muted-foreground">{result.club}</p>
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
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
