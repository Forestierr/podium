"use client";

import { motion } from "framer-motion";
import {
	Award,
	Building2,
	Calendar,
	ChevronLeft,
	Target,
	Trophy,
	User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";

interface AthleteScore {
	_id: string;
	apparatus: string;
	average: number;
	competitionName: string;
	competitionDate: string;
	competitionId: string;
}

interface CompetitionGroup {
	_id: string;
	name: string;
	date: string;
	scores: AthleteScore[];
	total?: number;
	rank?: number;
}

export default function AthleteProfileClient({
	athlete_id,
}: { athlete_id: Id<"gymnast"> }) {
	const router = useRouter();

	const gymnast = useQuery(api.gymnast.getGymnastDetails, {
		gymnastId: athlete_id,
	});

	if (gymnast === undefined) {
		return (
			<div className="container mx-auto px-4 py-8 space-y-8 bg-background">
				{/* Breadcrumb Skeleton */}
				<div className="flex items-center space-x-2">
					<Skeleton className="h-4 w-16" />
					<Skeleton className="h-4 w-4" />
					<Skeleton className="h-4 w-24" />
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* Left Column - Profile Card */}
					<div className="lg:col-span-1 space-y-6">
						<Card className="overflow-hidden border-none shadow-xl">
							<div className="bg-primary/10 h-32" />
							<CardContent className="relative pt-16 pb-8 text-center">
								<div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
									<Skeleton className="h-32 w-32 rounded-full border-4 border-background" />
								</div>
								<div className="space-y-4">
									<div className="flex flex-col items-center gap-2">
										<Skeleton className="h-8 w-48" />
										<Skeleton className="h-6 w-32 rounded-full" />
									</div>
									<div className="grid grid-cols-2 gap-4 pt-4">
										<Skeleton className="h-16 w-full rounded-xl" />
										<Skeleton className="h-16 w-full rounded-xl" />
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Quick Info Skeleton */}
						<Card>
							<CardContent className="p-6 space-y-4">
								{[1, 2, 3].map((i) => (
									<div key={i} className="flex items-center gap-3">
										<Skeleton className="h-10 w-10 rounded-lg" />
										<div className="space-y-2">
											<Skeleton className="h-4 w-20" />
											<Skeleton className="h-5 w-32" />
										</div>
									</div>
								))}
							</CardContent>
						</Card>
					</div>

					{/* Right Column - Competition History */}
					<div className="lg:col-span-2 space-y-6">
						<div className="flex items-center justify-between px-1">
							<Skeleton className="h-8 w-48" />
							<Skeleton className="h-6 w-32" />
						</div>

						{[1, 2].map((i) => (
							<Card key={i} className="overflow-hidden border-none shadow-lg">
								<CardHeader className="bg-muted/50 pb-4">
									<div className="flex justify-between items-center">
										<div className="space-y-2">
											<Skeleton className="h-6 w-48" />
											<Skeleton className="h-4 w-32" />
										</div>
										<Skeleton className="h-8 w-24 rounded-lg" />
									</div>
								</CardHeader>
								<CardContent className="p-0">
									<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-y sm:divide-y-0">
										{[1, 2, 3, 4, 5].map((j) => (
											<div key={j} className="p-4 space-y-2 text-center">
												<Skeleton className="h-10 w-10 mx-auto rounded-full" />
												<Skeleton className="h-4 w-12 mx-auto" />
												<Skeleton className="h-6 w-16 mx-auto" />
											</div>
										))}
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</div>
		);
	}

	if (gymnast === null) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen p-4 text-center bg-background">
				<User className="h-16 w-16 text-muted-foreground mb-4 opacity-20" />
				<h1 className="text-2xl font-bold mb-2 text-foreground">
					Athlète non trouvé
				</h1>
				<p className="text-muted-foreground mb-6">
					Le profil que vous recherchez n'existe pas ou a été supprimé.
				</p>
				<Button onClick={() => router.back()}>Retour</Button>
			</div>
		);
	}

	// Group scores by competition
	const scoresByCompetition = gymnast.scores.reduce(
		(acc: Record<string, CompetitionGroup>, score: AthleteScore) => {
			if (!acc[score.competitionName]) {
				const stats = gymnast.competitionStats?.find(
					(s) => s.competitionId === score.competitionId,
				);
				acc[score.competitionName] = {
					_id: score.competitionId,
					name: score.competitionName,
					date: score.competitionDate,
					scores: [],
					total: stats?.total,
					rank: stats?.rank,
				};
			}
			const group = acc[score.competitionName];
			if (group) {
				group.scores.push(score);
			}
			return acc;
		},
		{},
	);

	const competitions = Object.values(scoresByCompetition).sort(
		(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
	);

	return (
		<div className="min-h-screen bg-background text-foreground">
			<div className="max-w-4xl mx-auto px-4 py-8">
				<Button
					variant="ghost"
					className="mb-8 -ml-2 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
					onClick={() => router.push("/competition")}
				>
					<ChevronLeft className="h-4 w-4 mr-1" /> Retour aux compétitions
				</Button>

				<Breadcrumb className="mb-6">
					<BreadcrumbList>
						<BreadcrumbItem>
							<BreadcrumbLink asChild>
								<Link href="/">Accueil</Link>
							</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<BreadcrumbLink asChild>
								<Link href="/competition">Athlètes</Link>
							</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<BreadcrumbPage>
								{gymnast.firstName} {gymnast.lastName}
							</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>

				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4 }}
					className="space-y-10"
				>
					{/* Profile Header */}
					<div className="flex flex-col md:flex-row items-center md:items-start gap-8">
						<div className="h-32 w-32 rounded-3xl bg-muted/30 flex items-center justify-center text-muted-foreground shadow-inner border border-border shrink-0">
							<span className="text-5xl font-black">
								{gymnast.firstName[0]}
								{gymnast.lastName[0]}
							</span>
						</div>

						<div className="flex-1 text-center md:text-left space-y-6">
							<div className="space-y-2">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<h1 className="text-4xl md:text-5xl font-black tracking-tight">
										{gymnast.firstName} {gymnast.lastName}
									</h1>
									<Badge
										variant="outline"
										className="px-3 py-1 font-bold text-muted-foreground border-muted-foreground/20"
									>
										{gymnast.categoryName}
									</Badge>
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
								{[
									{ icon: Building2, label: "Club", value: gymnast.clubName },
									{ icon: Calendar, label: "Né en", value: gymnast.birthYear },
									{
										icon: Award,
										label: "Sexe",
										value: gymnast.gender === "M" ? "Masculin" : "Féminin",
									},
								].map((item, i) => (
									<div
										key={item.label}
										className="flex items-center gap-3 bg-muted/20 p-3 rounded-xl border border-transparent hover:border-border transition-colors"
									>
										<item.icon className="h-4 w-4 text-muted-foreground" />
										<div className="flex flex-col">
											<span className="text-[10px] uppercase font-bold text-muted-foreground/70 tracking-wider leading-none mb-1">
												{item.label}
											</span>
											<span className="font-bold text-sm leading-none">
												{item.value}
											</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>

					{/* Results Section */}
					<div className="space-y-8">
						<div className="flex items-end justify-between border-b border-border pb-4">
							<div className="space-y-1">
								<h2 className="text-2xl font-black flex items-center gap-2">
									<Trophy className="h-6 w-6 text-muted-foreground" />
									Palmarès
								</h2>
								<p className="text-sm text-muted-foreground font-medium">
									Historique des performances officielles
								</p>
							</div>
							<div className="text-xs font-bold uppercase tracking-widest text-muted-foreground/80 bg-muted/40 px-3 py-1 rounded-full border border-border">
								{competitions.length} compétition
								{competitions.length > 1 ? "s" : ""}
							</div>
						</div>

						{competitions.length === 0 ? (
							<div className="py-20 text-center bg-muted/10 rounded-3xl border border-dashed border-border">
								<Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
								<p className="text-muted-foreground font-medium">
									Aucun résultat enregistré.
								</p>
							</div>
						) : (
							<div className="space-y-12">
								{competitions.map((comp, idx) => (
									<motion.div
										key={comp.name}
										initial={{ opacity: 0, x: -5 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: idx * 0.1 }}
										className="group"
									>
										<div className="space-y-4">
											{/* Competition Header */}
											<div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-2">
												<div className="space-y-1">
													<Link href={`/competition/${comp._id}`}>
														<h3 className="text-xl font-black group-hover:text-primary transition-colors">
															{comp.name}
														</h3>
													</Link>
													<div className="flex items-center gap-3 text-sm text-muted-foreground font-bold">
														<span className="flex items-center gap-1.5 bg-muted/40 px-2 py-0.5 rounded-md">
															<Calendar className="h-3.5 w-3.5" />
															{new Date(comp.date).toLocaleDateString("fr-FR", {
																month: "long",
																year: "numeric",
															})}
														</span>
													</div>
												</div>

												<div className="flex items-center justify-end gap-4">
													{comp.total !== undefined && (
														<div className="flex flex-col items-end">
															<span className="text-[10px] uppercase font-black text-muted-foreground/70 tracking-tighter">
																Score Total
															</span>
															<span className="text-3xl font-black tracking-tighter">
																{comp.total.toFixed(2)}
															</span>
														</div>
													)}
													{comp.rank !== undefined && (
														<div className="h-14 w-14 ml-5 rounded-2xl bg-foreground text-background flex flex-col items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
															<span className="text-[10px] font-black uppercase tracking-tighter opacity-70 leading-none mb-0.5">
																Rang
															</span>
															<span className="text-2xl font-black leading-none">
																{comp.rank}
															</span>
														</div>
													)}
												</div>
											</div>

											{/* Scores Grid */}
											<Card className="bg-card border-border shadow-sm overflow-hidden rounded-2xl">
												<CardContent className="p-1 md:p-2 !pb-1">
													<div className="grid grid-cols-2 md:grid-cols-4 gap-1 md:gap-2">
														{comp.scores.map((score) => (
															<div
																key={score._id}
																className="relative flex flex-col items-center justify-center p-6 bg-muted/10 rounded-xl border border-transparent hover:border-border hover:bg-muted/20 transition-all duration-300"
															>
																<div className="h-10 w-10 relative grayscale group-hover:grayscale-0 transition-all duration-500 mb-3">
																	<Image
																		src={`/icons/icon_${(score.apparatus ?? "default").toLowerCase()}.svg`}
																		alt={score.apparatus}
																		fill
																		className="object-contain"
																	/>
																</div>
																<div className="text-center">
																	<p className="text-[10px] text-muted-foreground/70 font-black uppercase tracking-[0.2em] mb-1">
																		{score.apparatus}
																	</p>
																	<p className="text-2xl font-black tabular-nums tracking-tight">
																		{score.average.toFixed(2)}
																	</p>
																</div>
															</div>
														))}
													</div>
												</CardContent>
											</Card>
										</div>
									</motion.div>
								))}
							</div>
						)}
					</div>
				</motion.div>
			</div>
		</div>
	);
}
