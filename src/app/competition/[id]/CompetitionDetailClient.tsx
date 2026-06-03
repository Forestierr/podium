"use client";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
	BarChart3,
	Calendar,
	ChevronRight,
	Clock,
	MapPin,
	Trophy,
	Tv,
} from "lucide-react";
import Link from "next/link";
import React from "react";
import { Badge } from "~/components/ui/badge";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";

export default function CompetitionDetailClient({
	id,
}: { id: Id<"competition"> }) {
	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id,
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "En cours":
				return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800";
			case "À venir":
				return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800";
			case "Terminée":
				return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700";
			default:
				return "bg-slate-100 text-slate-700 border-slate-200";
		}
	};

	const getStatus = (startDate: string, endDate: string) => {
		const now = new Date();
		const start = new Date(startDate);
		const end = new Date(endDate);
		end.setHours(23, 59, 59, 999);

		if (now < start) return "À venir";
		if (now > end) return "Terminée";
		return "En cours";
	};

	if (competition === undefined || competition === null) {
		return (
			<div className="space-y-8 pb-10">
				{/* Breadcrumb Skeleton */}
				<div className="flex items-center space-x-2">
					<Skeleton className="h-4 w-16" />
					<Skeleton className="h-4 w-4" />
					<Skeleton className="h-4 w-24" />
					<Skeleton className="h-4 w-4" />
					<Skeleton className="h-4 w-32" />
				</div>

				{/* Hero Card Skeleton */}
				<Card className="overflow-hidden border-none shadow-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
					<CardHeader className="pb-2">
						<div className="space-y-4">
							<div className="flex gap-3">
								<Skeleton className="h-6 w-20 rounded-full" />
								<Skeleton className="h-6 w-24 rounded-full" />
							</div>
							<Skeleton className="h-10 w-2/3" />
						</div>
					</CardHeader>
					<CardContent>
						<div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mt-4">
							<Skeleton className="h-6 w-48" />
							<Skeleton className="h-6 w-32" />
						</div>
					</CardContent>
				</Card>

				{/* Action Grid Skeleton */}
				<div className="space-y-4">
					<Skeleton className="h-8 w-64 px-1" />
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{[1, 2, 3].map((i) => (
							<Card key={i} className="h-full border-2">
								<CardHeader className="pb-2">
									<Skeleton className="w-12 h-12 rounded-2xl mb-2" />
									<Skeleton className="h-6 w-32" />
								</CardHeader>
								<CardContent className="space-y-3">
									<Skeleton className="h-4 w-full" />
									<Skeleton className="h-4 w-2/3" />
									<Skeleton className="h-4 w-24 pt-2" />
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</div>
		);
	}

	const status = getStatus(competition.startDate, competition.endDate);
	const isLive = status === "En cours";

	return (
		<div className="space-y-8 pb-10">
			<Breadcrumb>
				<BreadcrumbList>
					<BreadcrumbItem>
						<BreadcrumbLink asChild>
							<Link href="/">Accueil</Link>
						</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbLink asChild>
							<Link href="/competition">Compétitions</Link>
						</BreadcrumbLink>
					</BreadcrumbItem>
					<BreadcrumbSeparator />
					<BreadcrumbItem>
						<BreadcrumbPage>{competition.name}</BreadcrumbPage>
					</BreadcrumbItem>
				</BreadcrumbList>
			</Breadcrumb>

			{/* Competition Hero Section */}
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
			>
				<Card className="overflow-hidden border-none shadow-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
					<div className="absolute top-0 right-0 p-6 pointer-events-none opacity-10">
						<Trophy className="w-32 h-32 text-primary rotate-12" />
					</div>
					<CardHeader className="relative z-10 pb-2">
						<div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
							<div className="space-y-1">
								<div className="flex items-center gap-3 mb-2">
									<Badge className={getStatusColor(status)}>
										{isLive && (
											<span className="mr-1.5 flex h-2 w-2 rounded-full bg-green-500 animate-pulse" />
										)}
										{status}
									</Badge>
									{competition.type && (
										<Badge
											variant="outline"
											className="text-muted-foreground border-slate-200 dark:border-slate-800"
										>
											{competition.type}
										</Badge>
									)}
								</div>
								<h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
									{competition.name}
								</h1>
							</div>
						</div>
					</CardHeader>
					<CardContent className="relative z-10">
						<div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mt-4 text-muted-foreground">
							<div className="flex items-center gap-2">
								<div className="p-2 rounded-full bg-primary/10 text-primary">
									<Calendar className="w-4 h-4" />
								</div>
								<span className="font-medium">
									{new Date(competition.startDate).toLocaleDateString("fr-FR", {
										weekday: "long",
										day: "numeric",
										month: "long",
										year: "numeric",
									})}
								</span>
							</div>
							<div className="flex items-center gap-2">
								<div className="p-2 rounded-full bg-primary/10 text-primary">
									<MapPin className="w-4 h-4" />
								</div>
								<span className="font-medium">{competition.location}</span>
							</div>
						</div>
					</CardContent>
				</Card>
			</motion.div>

			{/* Action Grid / Informations */}
			<div className="space-y-4">
				<h2 className="text-xl font-bold px-1 flex items-center gap-2">
					<BarChart3 className="w-5 h-5 text-primary" />
					Informations & Actions
				</h2>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					{/* Live Action Card */}
					<motion.div
						whileHover={{ y: -5 }}
						transition={{ type: "spring", stiffness: 300 }}
					>
						<Link
							href={`/competition/${competition._id}/live`}
							className={!isLive ? "pointer-events-none" : ""}
						>
							<Card
								className={`h-full border-2 transition-all duration-300 overflow-hidden group ${
									isLive
										? "border-green-500/20 hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/10"
										: "opacity-60 grayscale"
								}`}
							>
								<CardHeader className="pb-2">
									<div
										className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 ${
											isLive
												? "bg-green-100 text-green-600 dark:bg-green-900/40"
												: "bg-slate-100 text-slate-400"
										}`}
									>
										<Tv className="w-6 h-6" />
									</div>
									<CardTitle className="text-xl">Suivre en direct</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="text-sm text-muted-foreground mb-4">
										Scores et notations en temps réel de tous les agrès en
										cours.
									</p>
									<div
										className={`inline-flex items-center text-sm font-bold ${
											isLive
												? "text-green-600 group-hover:gap-2 transition-all"
												: "text-slate-400"
										}`}
									>
										{isLive
											? "Accéder au live"
											: status === "À venir"
												? "Live non disponible"
												: "Le live est terminé"}
										{isLive && <ChevronRight className="w-4 h-4" />}
									</div>
								</CardContent>
							</Card>
						</Link>
					</motion.div>

					{/* Results Action Card */}
					<motion.div
						whileHover={{ y: -5 }}
						transition={{ type: "spring", stiffness: 300 }}
					>
						<Link href={`/competition/${competition._id}/result`}>
							<Card className="h-full border-2 border-primary/10 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 overflow-hidden group">
								<CardHeader className="pb-2">
									<div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/40 flex items-center justify-center mb-2">
										<Trophy className="w-6 h-6" />
									</div>
									<CardTitle className="text-xl">Résultats complets</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="text-sm text-muted-foreground mb-4">
										Classements par catégorie, médailles et scores détaillés
										archivés.
									</p>
									<div className="inline-flex items-center text-sm font-bold text-blue-600 group-hover:gap-2 transition-all">
										Voir les résultats
										<ChevronRight className="w-4 h-4" />
									</div>
								</CardContent>
							</Card>
						</Link>
					</motion.div>

					{/* Schedule Action Card */}
					<motion.div
						whileHover={{ y: -5 }}
						transition={{ type: "spring", stiffness: 300 }}
					>
						<Link href={`/competition/${competition._id}/schedule`}>
							<Card className="h-full border-2 border-slate-200 dark:border-slate-800 hover:border-primary/50 hover:shadow-lg transition-all duration-300 overflow-hidden group">
								<CardHeader className="pb-2">
									<div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 flex items-center justify-center mb-2">
										<Clock className="w-6 h-6" />
									</div>
									<CardTitle className="text-xl">
										Programme & Horaires
									</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="text-sm text-muted-foreground mb-4">
										Consultez l'ordre de passage des gymnastes et les horaires
										des tournus.
									</p>
									<div className="inline-flex items-center text-sm font-bold text-slate-600 dark:text-slate-400 group-hover:gap-2 transition-all">
										Consulter l'horaire
										<ChevronRight className="w-4 h-4" />
									</div>
								</CardContent>
							</Card>
						</Link>
					</motion.div>
				</div>
			</div>
		</div>
	);
}
