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

					<ScrollArea className="flex-1 mt-2">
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
											className="flex justify-between items-center p-3 rounded-lg border bg-card text-card-foreground shadow-sm"
										>
											<div>
												<p className="font-semibold">{d.fault}</p>
												<p className="text-xs text-muted-foreground">
													{d.category}
												</p>
											</div>
											<div className="text-destructive font-bold whitespace-nowrap ml-4">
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
								<div className="rounded-md border">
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
								<div className="rounded-md border">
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
													<td className="p-2 font-bold text-destructive">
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
									<div className="bg-primary/10 p-2 rounded-md text-primary">
										<FileText className="h-6 w-6" />
									</div>
									<div className="flex-1">
										<h4 className="font-semibold">Directives 2026</h4>
										<p className="text-xs text-muted-foreground">
											Ouvrir le PDF officiel
										</p>
									</div>
								</a>

								{/* Ajouter plus de documents ici si besoin */}
							</div>
						</TabsContent>
					</ScrollArea>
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
