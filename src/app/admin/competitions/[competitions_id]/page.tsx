// CompetitionDashboardPage.tsx
"use client";

import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Eye, Scale, Settings, UserCheck, Users } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function CompetitionDashboardPage() {
	const router = useRouter();
	const params = useParams();
	const competitionIdParam = params?.competitions_id;

	if (!competitionIdParam || Array.isArray(competitionIdParam)) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<p className="text-gray-500 text-lg">
					Aucune compétition sélectionnée.
				</p>
			</div>
		);
	}

	const competitionId: string = competitionIdParam;
	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitionId as Id<"competition">,
	});

	const competitionSections = [
		{
			id: "gymnasts",
			label: "Gymnastes",
			icon: Users,
			getPath: () =>
				competitionId ? `/admin/competitions/${competitionId}/athletes` : "#",
		},
		{
			id: "judges",
			label: "Juges",
			icon: UserCheck,
			getPath: () =>
				competitionId
					? `/admin/competitions/${competitionId}/assign-judges`
					: "#",
		},
		{
			id: "scoring",
			label: "Notation",
			icon: Scale,
			getPath: () =>
				competitionId ? `/admin/competitions/${competitionId}/result` : "#",
		},
		{
			id: "results",
			label: "Résultats",
			icon: Eye,
			getPath: () =>
				competitionId
					? `/admin/competitions/${competitionId}/result/category/1`
					: "#",
		},
		{
			id: "administration",
			label: "Administration",
			icon: Settings,
			getPath: () => "#",
		},
	];

	return (
		<motion.main
			className="flex-1 p-8 ml-72"
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, ease: "easeInOut" }}
		>
			<h1 className="text-3xl font-bold mb-6 text-gray-800">
				Tableau de bord - Compétition {competition?.name}
			</h1>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
				{competitionSections.map((section, i) => {
					const Icon = section.icon;
					return (
						<motion.div
							key={section.id}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: i * 0.1 }}
							className="w-full"
						>
							<Card
								className="cursor-pointer hover:scale-105 transition-transform rounded-xl shadow-lg bg-gradient-to-r from-blue-400 to-purple-500 text-white w-full h-48 flex flex-col justify-between"
								onClick={() => router.push(section.getPath())}
							>
								<CardHeader>
									<div className="flex items-center space-x-2">
										<Icon className="w-6 h-6" />
										<CardTitle>{section.label}</CardTitle>
									</div>
								</CardHeader>
								<CardContent>
									<p className="text-sm opacity-80">
										Accédez à la gestion de {section.label.toLowerCase()}.
									</p>
								</CardContent>
							</Card>
						</motion.div>
					);
				})}
			</div>
		</motion.main>
	);
}
