"use client";

import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Search, UserCircle, Users } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Input } from "~/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

export default function AdminGymnastsPage() {
	const params = useParams();
	const competitions_id = params?.competitions_id as Id<"competition">;
	const [searchTerm, setSearchTerm] = useState("");

	const gymnasts = useQuery(api.judge.listGymnastsForCompetition, {
		competitionId: competitions_id,
	});

	const filteredGymnasts = gymnasts?.filter(
		(g) =>
			g.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			g.club.toLowerCase().includes(searchTerm.toLowerCase()),
	);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-2xl font-bold tracking-tight">Gymnastes de la compétition</h1>
				<p className="text-muted-foreground">Liste des participants inscrits à cet événement.</p>
			</div>

			<Card>
				<CardHeader>
					<div className="relative">
						<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Rechercher un gymnaste, un club..."
							className="pl-8"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<table className="w-full text-sm text-left">
							<thead className="text-xs text-muted-foreground uppercase bg-muted/50">
								<tr>
									<th className="px-4 py-3 font-medium">Nom complet</th>
									<th className="px-4 py-3 font-medium">Année</th>
									<th className="px-4 py-3 font-medium">Club</th>
									<th className="px-4 py-3 font-medium">Catégorie</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-border">
								{gymnasts === undefined ? (
									<tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Chargement...</td></tr>
								) : filteredGymnasts?.length === 0 ? (
									<tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Aucun gymnaste trouvé.</td></tr>
								) : (
									filteredGymnasts?.map((g) => (
										<tr key={g._id} className="hover:bg-muted/30 transition-colors">
											<td className="px-4 py-3 flex items-center">
												<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
													<UserCircle className="h-4 w-4 text-primary" />
												</div>
												<span className="font-bold">{g.lastName} {g.firstName}</span>
											</td>
											<td className="px-4 py-3">{g.birthYear}</td>
											<td className="px-4 py-3">{g.club}</td>
											<td className="px-4 py-3">
												<span className="bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
													{g.category}
												</span>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
