"use client";

import { FileText, Info, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { angles, deductions, tolerances } from "~/lib/deductions";
import { Button } from "./ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "./ui/drawer";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

export function JudgeHelpPanel() {
	const [searchQuery, setSearchQuery] = useState("");

	const filteredDeductions = useMemo(() => {
		if (!searchQuery) return deductions;
		const query = searchQuery.toLowerCase();
		return deductions.filter(
			(d) =>
				d.fault.toLowerCase().includes(query) ||
				d.category.toLowerCase().includes(query) ||
				d.keywords.some((k) => k.toLowerCase().includes(query)),
		);
	}, [searchQuery]);

	return (
		<Drawer>
			<DrawerTrigger asChild>
				<Button
					variant="outline"
					size="icon"
					className="rounded-full shadow-sm"
				>
					<Info className="h-5 w-5" />
					<span className="sr-only">Aide</span>
				</Button>
			</DrawerTrigger>
			<DrawerContent className="max-h-[90vh] flex flex-col">
				<DrawerHeader>
					<DrawerTitle>Aide & Directives Juges</DrawerTitle>
					<DrawerDescription>
						Recherchez rapidement une faute ou consultez les documents
						officiels.
					</DrawerDescription>
				</DrawerHeader>

				<div className="px-4 pb-2">
					<div className="relative">
						<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							type="search"
							placeholder="Rechercher (ex: chute, réception, tenue...)"
							className="pl-8"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
						/>
					</div>
				</div>

				<Tabs
					defaultValue="deductions"
					className="flex-1 overflow-hidden flex flex-col"
				>
					<div className="px-4">
						<TabsList className="w-full grid grid-cols-3">
							<TabsTrigger value="deductions">Déductions</TabsTrigger>
							<TabsTrigger value="tolerances">Tolérances</TabsTrigger>
							<TabsTrigger value="documents">Documents</TabsTrigger>
						</TabsList>
					</div>

					<div className="flex-1 overflow-y-auto overflow-x-hidden mt-2">
						<TabsContent value="deductions" className="px-4 py-2 m-0 space-y-4">
							{filteredDeductions.length === 0 ? (
								<p className="text-center text-muted-foreground py-8">
									Aucune déduction trouvée pour "{searchQuery}"
								</p>
							) : (
								<div className="grid gap-3">
									{filteredDeductions.map((d) => (
										<div
											key={`${d.category}-${d.fault}`}
											className="flex justify-between items-center p-3 rounded-lg border bg-card text-card-foreground shadow-sm w-full"
										>
											<div className="flex-1 min-w-0 pr-2">
												<p className="font-semibold break-words whitespace-normal text-sm leading-tight">
													{d.fault}
												</p>
												<p className="text-xs text-muted-foreground mt-1 truncate">
													{d.category}
												</p>
											</div>
											<div className="text-primary font-bold whitespace-nowrap ml-2 flex-shrink-0">
												{d.penalty}
											</div>
										</div>
									))}
								</div>
							)}
						</TabsContent>

						<TabsContent value="tolerances" className="px-4 py-2 m-0 space-y-6">
							<div>
								<h3 className="font-semibold mb-3">Tolérances d'écart</h3>
								<div className="rounded-md border overflow-hidden">
									<table className="w-full text-sm text-left">
										<thead className="bg-muted">
											<tr>
												<th className="p-2 font-medium">Note la plus haute</th>
												<th className="p-2 font-medium">Écart autorisé</th>
											</tr>
										</thead>
										<tbody>
											{tolerances.map((t) => (
												<tr key={t.range} className="border-t">
													<td className="p-2">{t.range}</td>
													<td className="p-2 font-bold">{t.allowedDiff}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>

							<div>
								<h3 className="font-semibold mb-3">
									Angles (Chutes & Positions)
								</h3>
								<div className="rounded-md border overflow-hidden">
									<table className="w-full text-sm text-left">
										<thead className="bg-muted">
											<tr>
												<th className="p-2 font-medium">Écart d'angle</th>
												<th className="p-2 font-medium">Déduction</th>
											</tr>
										</thead>
										<tbody>
											{angles.map((a) => (
												<tr key={a.range} className="border-t">
													<td className="p-2">{a.range}</td>
													<td className="p-2 font-bold text-primary">
														{a.deduction}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
								<p className="text-xs text-muted-foreground mt-2 italic">
									Note : Après une chute, revenir à la position finale, sinon
									-0.4.
								</p>
							</div>
						</TabsContent>

						<TabsContent value="documents" className="px-4 py-2 m-0 space-y-4">
							<div className="flex flex-col gap-3">
								<a
									href="/pdfs/directives_2026.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">Directives 2026</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/Programme_de_competition_2026_C1-C4.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Programme de compétition C1-C4
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_Barren_2025_Januar_df.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Tabelle - Barres parallèles
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_Boden_2025_September.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">Tabelle - Sol</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_Reck_2025_Januar_df.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Tabelle - Barre fixe
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_Schaukelringe_2025_September.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Tabelle - Anneaux balançants
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_Sprung_2025_Januar_df.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Tabelle - Sauts au minitrampoline
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
								<a
									href="/pdfs/EST_SSB_April_2018_01_df.pdf"
									target="_blank"
									rel="noreferrer"
									className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
								>
									<div className="bg-primary/10 p-2 rounded-md text-primary flex-shrink-0">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold truncate">
											Tabelle - Barres asymétriques scolaires
										</h4>
										<p className="text-xs text-muted-foreground truncate">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>
							</div>
						</TabsContent>
					</div>
				</Tabs>

				<DrawerFooter className="pt-2">
					<DrawerClose asChild>
						<Button variant="outline">Fermer</Button>
					</DrawerClose>
				</DrawerFooter>
			</DrawerContent>
		</Drawer>
	);
}
