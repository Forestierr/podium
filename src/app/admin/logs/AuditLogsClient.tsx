"use client";

import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
	Activity,
	Calendar,
	Search,
	Shield,
	User as UserIcon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "~/components/ui/table";

export default function AuditLogsClient() {
	const [search, setSearch] = useState("");
	const logs = useQuery(api.audit_logs.getLogs, {
		limit: 100,
		search: search || undefined,
	});

	const getActionBadge = (action: string) => {
		switch (action) {
			case "CREATE_SCORE":
				return <Badge className="bg-green-500">Création Score</Badge>;
			case "UPDATE_SCORE":
				return <Badge className="bg-blue-500">Mise à jour Score</Badge>;
			case "DELETE_SCORE":
				return <Badge variant="destructive">Suppression Score</Badge>;
			default:
				return <Badge variant="outline">{action}</Badge>;
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Logs d'Audit</h1>
					<p className="text-muted-foreground">
						Suivez toutes les actions sensibles effectuées sur la plateforme.
					</p>
				</div>
				<div className="relative w-full md:w-72">
					<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
					<Input
						type="search"
						placeholder="Rechercher une action..."
						className="pl-8"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Activity className="h-5 w-5 text-blue-500" />
						Actions récentes
					</CardTitle>
				</CardHeader>
				<CardContent className="p-0 sm:p-6">
					<div className="hidden sm:block overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date & Heure</TableHead>
									<TableHead>Utilisateur</TableHead>
									<TableHead>Action</TableHead>
									<TableHead>Entité</TableHead>
									<TableHead>Détails</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{!logs ? (
									<TableRow>
										<TableCell colSpan={5} className="text-center py-8">
											Chargement des logs...
										</TableCell>
									</TableRow>
								) : logs.length === 0 ? (
									<TableRow>
										<TableCell colSpan={5} className="text-center py-8">
											Aucun log trouvé.
										</TableCell>
									</TableRow>
								) : (
									logs.map((log) => (
										<TableRow key={log._id}>
											<TableCell className="whitespace-nowrap">
												<div className="flex flex-col">
													<span className="font-medium">
														{format(log.timestamp, "dd MMM yyyy", {
															locale: fr,
														})}
													</span>
													<span className="text-xs text-muted-foreground">
														{format(log.timestamp, "HH:mm:ss")}
													</span>
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
														<UserIcon className="h-4 w-4 text-muted-foreground" />
													</div>
													<div className="flex flex-col">
														<span className="text-sm font-medium leading-none">
															{log.userName}
														</span>
														<span className="text-xs text-muted-foreground">
															{log.userEmail}
														</span>
													</div>
												</div>
											</TableCell>
											<TableCell>{getActionBadge(log.action)}</TableCell>
											<TableCell>
												<span className="text-xs font-mono bg-muted px-1 rounded uppercase">
													{log.entityType}
												</span>
											</TableCell>
											<TableCell className="max-w-xs truncate text-sm">
												{log.details}
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>

					{/* Mobile View: Card-based layout */}
					<div className="sm:hidden divide-y divide-border">
						{!logs ? (
							<div className="p-8 text-center text-muted-foreground">
								Chargement des logs...
							</div>
						) : logs.length === 0 ? (
							<div className="p-8 text-center text-muted-foreground">
								Aucun log trouvé.
							</div>
						) : (
							logs.map((log) => (
								<div key={log._id} className="p-4 space-y-4">
									<div className="flex justify-between items-start">
										<div className="flex flex-col">
											<span className="text-sm font-bold">
												{format(log.timestamp, "dd MMMM yyyy", { locale: fr })}
											</span>
											<span className="text-xs text-muted-foreground">
												{format(log.timestamp, "HH:mm:ss")}
											</span>
										</div>
										<span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded uppercase">
											{log.entityType}
										</span>
									</div>

									<div className="flex items-center gap-3">
										<div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
											<UserIcon className="h-5 w-5 text-muted-foreground" />
										</div>
										<div className="flex flex-col">
											<span className="text-sm font-semibold">
												{log.userName}
											</span>
											<span className="text-xs text-muted-foreground">
												{log.userEmail}
											</span>
										</div>
									</div>

									<div className="space-y-2">
										<div className="flex items-center gap-2">
											<span className="text-xs text-muted-foreground">
												Action:
											</span>
											{getActionBadge(log.action)}
										</div>
										<div className="text-sm bg-muted p-2 rounded-lg break-words">
											<span className="text-xs font-semibold text-muted-foreground block mb-1">
												Détails:
											</span>
											{log.details}
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
