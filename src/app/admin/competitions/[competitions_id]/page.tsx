"use client";

import { useQuery } from "convex/react";
import {
	Calendar,
	CalendarCheck,
	Eye,
	MapPin,
	Scale,
	Settings,
	Trophy,
	UserCheck,
	Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";

export default function CompetitionDashboardPage() {
	const router = useRouter();
	const params = useParams();
	const competitionId = params?.competitions_id as Id<"competition">;

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId,
	});

	if (competition === undefined) {
		return (
			<div className="text-center py-12 text-muted-foreground italic">
				Chargement...
			</div>
		);
	}

	if (!competition) {
		return (
			<div className="text-center py-12 text-destructive font-bold">
				Compétition introuvable.
			</div>
		);
	}

	const sections = [
		{
			id: "gymnasts",
			label: "Gymnastes",
			icon: Users,
			description: "Gérer les participants et les clubs.",
			href: `/admin/competitions/${competitionId}/athletes`,
			color: "text-blue-600",
			bg: "bg-blue-100 dark:bg-blue-900/20",
		},
		{
			id: "judges",
			label: "Juges",
			icon: UserCheck,
			description: "Assigner les juges aux agrès.",
			href: `/admin/competitions/${competitionId}/assign-judges`,
			color: "text-purple-600",
			bg: "bg-purple-100 dark:bg-purple-900/20",
		},
		{
			id: "results",
			label: "Résultats",
			icon: Trophy,
			description: "Consulter et valider les scores.",
			href: `/admin/competitions/${competitionId}/results`,
			color: "text-emerald-600",
			bg: "bg-emerald-100 dark:bg-emerald-900/20",
		},
		{
			id: "schedule",
			label: "Horaires",
			icon: CalendarCheck,
			description: "Gérer le planning et les passages.",
			href: `/admin/competitions/${competitionId}/schedule`,
			color: "text-orange-600",
			bg: "bg-orange-100 dark:bg-orange-900/20",
		},
	];

	return (
		<div className="space-y-6">
			<Card className="border-border bg-card overflow-hidden">
				<CardHeader className="bg-primary/5 border-b border-border">
					<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
						<div className="space-y-1">
							<CardTitle className="text-2xl font-bold">
								{competition.name}
							</CardTitle>
							<div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-2">
								<div className="flex items-center">
									<Calendar className="mr-1 h-4 w-4" />{" "}
									{new Date(competition.startDate).toLocaleDateString("fr-FR")}
								</div>
								<div className="flex items-center">
									<MapPin className="mr-1 h-4 w-4" /> {competition.location}
								</div>
								<div className="flex items-center">
									<Trophy className="mr-1 h-4 w-4" /> {competition.type}
								</div>
							</div>
						</div>
						<Button asChild>
							<Link href={`/admin/competitions/${competitionId}/edit`}>
								<Settings className="mr-2 h-4 w-4" /> Paramètres
							</Link>
						</Button>
					</div>
				</CardHeader>
			</Card>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
				{sections.map((section) => (
					<Card
						key={section.id}
						className="hover:border-primary/50 transition-all flex flex-col h-full"
					>
						<CardHeader>
							<div
								className={`${section.bg} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}
							>
								<section.icon className={`h-6 w-6 ${section.color}`} />
							</div>
							<CardTitle>{section.label}</CardTitle>
							<CardDescription>{section.description}</CardDescription>
						</CardHeader>
						<CardFooter className="mt-auto">
							<Button
								variant="ghost"
								className="w-full justify-between group"
								asChild
							>
								<Link href={section.href}>
									Accéder{" "}
									<Eye className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
								</Link>
							</Button>
						</CardFooter>
					</Card>
				))}
			</div>
		</div>
	);
}
