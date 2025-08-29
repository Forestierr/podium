"use client";
import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import {
	RefreshCw,
	Trophy,
	Medal,
	Star,
	X,
	ChevronDown,
	ChevronUp,
} from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { motion } from "framer-motion";

const currentRankings = [
	{
		rank: 1,
		name: "Emma Dubois",
		club: "Gymnastic Club Paris",
		total: 56.85,
		scores: { sol: 14.2, saut: 14.75, barres: 13.9, poutre: 14.0 },
	},
	{
		rank: 2,
		name: "Sophie Martin",
		club: "AS Marseille Gym",
		total: 55.92,
		scores: { sol: 13.85, saut: 14.2, barres: 14.17, poutre: 13.7 },
	},
	{
		rank: 3,
		name: "Léa Moreau",
		club: "Gymnastic Club Lyon",
		total: 54.675,
		scores: { sol: 13.425, saut: 13.9, barres: 13.65, poutre: 13.7 },
	},
	{
		rank: 4,
		name: "Clara Rousseau",
		club: "Club Gym Toulouse",
		total: 54.125,
		scores: { sol: 13.225, saut: 13.65, barres: 13.5, poutre: 13.75 },
	},
	{
		rank: 5,
		name: "Marie Petit",
		club: "Gym Club Bordeaux",
		total: 53.8,
		scores: { sol: 13.1, saut: 13.4, barres: 13.8, poutre: 13.5 },
	},
];

export default function Page() {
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
		else return <Medal className="w-5 h-5" />;
	};

	const scoreColors: Record<string, string> = {
		sol: "text-red-600",
		saut: "text-blue-600",
		barres: "text-purple-600",
		poutre: "text-green-600",
	};

	if (!currentRankings) return <div>Chargement...</div>;

	return (
		<div>
			<div className="space-y-6 mb-5">
				<div className="flex justify-between items-center text-black">
					<div>
						<h1 className="text-3xl font-bold text-gray-900">Résultats</h1>
						<p className="text-1xl">TODO: competition.name</p>
					</div>
					<Select value={"all"} onValueChange={(v) => console.log(v)}>
						<SelectTrigger className="w-48">
							<SelectValue placeholder="Catégorie" />
						</SelectTrigger>
						<SelectContent className="w-48 text-black bg-white">
							<SelectItem value="all">Toutes les catégories</SelectItem>
							<SelectItem value="C1G">C1 G</SelectItem>
							<SelectItem value="C2G">C2 G</SelectItem>
							<SelectItem value="C3G">C3 G</SelectItem>
							<SelectItem value="C1F">C1 F</SelectItem>
							<SelectItem value="C2F">C2 F</SelectItem>
							<SelectItem value="C3F">C3 F</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			{/* TODO: add folding sections for each category */}
			<Card className="mb-8 text-black">
				<CardHeader className="flex flex-row items-center justify-between cursor-pointer">
					<CardTitle>Catégorie 1 - Féminie</CardTitle>
					<ChevronDown className={`transition-transform`} />
				</CardHeader>
				<CardContent className="space-y-6">
					<div className="flex justify-center items-end space-x-10 mb-14">
						{/* Ordre du podium : 2 (gauche), 1 (centre, plus haut), 3 (droite) */}
						{[
							currentRankings[1], // 2ème place à gauche
							currentRankings[0], // 1ère place au centre
							currentRankings[2], // 3ème place à droite
						].map((gymnast, i) => (
							<motion.div
								key={gymnast.rank}
								initial={{ opacity: 0, y: 30 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: i * 0.2 }}
								className="flex flex-col items-center"
								style={{
									// Hauteur du podium : centre plus haut
									marginBottom: i === 1 ? "0px" : "-32px", // centre plus haut
								}}
							>
								<div
									className={`w-14 h-14 rounded-full flex items-center justify-center ${getRankColor(gymnast.rank)}`}
								>
									{getRankIcon(gymnast.rank)}
								</div>
								<p className="font-semibold mt-2">{gymnast.name}</p>
								<p className="text-sm text-muted-foreground">{gymnast.club}</p>
								<p className="text-xl font-bold text-primary mt-1">
									{gymnast.total}
								</p>
							</motion.div>
						))}
					</div>

					<div className="space-y-3">
						{currentRankings.map((gymnast, i) => (
							<motion.div
								key={gymnast.rank}
								initial={{ opacity: 0, x: 30 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: i * 0.15 }}
								className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md"
							>
								<div className="flex items-center space-x-4">
									<div
										className={`w-10 h-10 rounded-full flex items-center justify-center ${getRankColor(gymnast.rank)}`}
									>
										{getRankIcon(gymnast.rank)}
									</div>
									<div>
										<p className="font-semibold">{gymnast.name}</p>
										<p className="text-sm text-muted-foreground">
											{gymnast.club}
										</p>
									</div>
								</div>

								<div className="flex items-center space-x-6">
									<div className="grid grid-cols-4 gap-2 text-center text-sm">
										{Object.entries(gymnast.scores).map(([app, score]) => (
											<div key={app}>
												<p className="text-muted-foreground capitalize">
													{app}
												</p>
												<p className={`font-medium ${scoreColors[app]}`}>
													{score}
												</p>
											</div>
										))}
									</div>

									<div className="text-right">
										<p className="text-2xl font-bold text-primary">
											{gymnast.total}
										</p>
										<p className="text-sm text-muted-foreground">Total</p>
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
