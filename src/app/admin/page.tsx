"use client";

import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import {
	Activity,
	ArrowRight,
	PlusCircle,
	Send,
	Trophy,
	UserCircle,
	UserPlus,
	Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";

export default function AdminDashboard() {
	const competitions = useQuery(api.competitions.listCompetitions);
	const judges = useQuery(api.judge.listJudge, { ignoreJudgeIds: [] });
	const gymnasts = useQuery(api.gymnast.listGymnasts);

	const stats = [
		{
			name: "Compétitions",
			value: competitions?.length ?? "...",
			icon: Trophy,
			color: "text-blue-600",
			bg: "bg-blue-100 dark:bg-blue-900/20",
			href: "/admin/competitions",
		},
		{
			name: "Juges",
			value: judges?.length ?? "...",
			icon: Users,
			color: "text-purple-600",
			bg: "bg-purple-100 dark:bg-purple-900/20",
			href: "/admin/judges",
		},
		{
			name: "Gymnastes",
			value: gymnasts?.length ?? "...",
			icon: UserCircle,
			color: "text-emerald-600",
			bg: "bg-emerald-100 dark:bg-emerald-900/20",
			href: "/admin/gymnasts",
		},
	];

	return (
		<div className="space-y-8">
			<div>
				<h1 className="text-3xl font-bold tracking-tight text-foreground">
					Dashboard
				</h1>
				<p className="text-muted-foreground">
					Bienvenue dans l'interface d'administration de Podium.
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid gap-4 md:grid-cols-3">
				{stats.map((stat) => (
					<Card key={stat.name} className="overflow-hidden">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
							<div className={`${stat.bg} p-2 rounded-full`}>
								<stat.icon className={`h-4 w-4 ${stat.color}`} />
							</div>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{stat.value}</div>
							<Button
								variant="link"
								asChild
								className="p-0 h-auto mt-2 text-xs"
							>
								<Link href={stat.href} className="flex items-center">
									Gérer <ArrowRight className="ml-1 h-3 w-3" />
								</Link>
							</Button>
						</CardContent>
					</Card>
				))}
			</div>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
				{/* Recent Competitions */}
				<Card className="col-span-4">
					<CardHeader>
						<CardTitle>Compétitions récentes</CardTitle>
						<CardDescription>
							Les dernières compétitions enregistrées.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{competitions === undefined ? (
								<p className="text-sm text-muted-foreground text-center py-4">
									Chargement...
								</p>
							) : competitions.length === 0 ? (
								<p className="text-sm text-muted-foreground text-center py-4">
									Aucune compétition.
								</p>
							) : (
								competitions.slice(0, 5).map((comp: Doc<"competition">) => (
									<div
										key={comp._id}
										className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
									>
										<div className="space-y-1">
											<p className="text-sm font-medium leading-none">
												{comp.name}
											</p>
											<p className="text-xs text-muted-foreground">
												{comp.location} • {comp.startDate}
											</p>
										</div>
										<Button variant="ghost" size="sm" asChild>
											<Link href={`/admin/competitions/${comp._id}`}>Voir</Link>
										</Button>
									</div>
								))
							)}
						</div>
						<Button className="w-full mt-6" variant="outline" asChild>
							<Link href="/admin/competitions">
								Voir toutes les compétitions
							</Link>
						</Button>
					</CardContent>
				</Card>

				{/* Quick Actions */}
				<Card className="col-span-4 md:col-span-4 lg:col-span-3">
					<CardHeader>
						<CardTitle>Actions rapides</CardTitle>
						<CardDescription>Gérer les ressources courantes.</CardDescription>
					</CardHeader>
					<CardContent className="space-y-2">
						<Button className="w-full justify-start" variant="outline" asChild>
							<Link href="/admin/competitions/new">
								<PlusCircle className="mr-2 h-4 w-4" /> Nouvelle compétition
							</Link>
						</Button>
						<Button className="w-full justify-start" variant="outline" asChild>
							<Link href="/admin/judges">
								<Send className="mr-2 h-4 w-4" /> Inviter un juge
							</Link>
						</Button>
						<Button className="w-full justify-start" variant="outline" asChild>
							<Link href="/admin/gymnasts">
								<UserPlus className="mr-2 h-4 w-4" /> Ajouter un gymnaste
							</Link>
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
