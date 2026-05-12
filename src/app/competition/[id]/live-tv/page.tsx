"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize, Minimize, Settings2, X } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { Button } from "~/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

export default function LiveTVPage({
	params,
}: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const router = useRouter();
	const searchParams = useSearchParams();
	const compId = id as Id<"competition">;

	const [showAdmin, setShowAdmin] = useState(false);
	const [now, setNow] = useState(new Date());
	const [isFullscreen, setIsFullscreen] = useState(false);

	// Paramètres (URL prioritaires, sinon défaut)
	const cols = Number.parseInt(searchParams.get("cols") || "1");
	const turnusIdFilter = searchParams.get("turnusId") || "realtime";
	const apparatusFilter = searchParams.get("apparatus") || "all";

	const liveData = useQuery(api.live.getLiveTV, { competitionId: compId });

	// Mise à jour de l'heure toutes les minutes
	useEffect(() => {
		const interval = setInterval(() => {
			setNow(new Date());
		}, 1000 * 60);
		return () => clearInterval(interval);
	}, []);

	// Écouteur de plein écran
	useEffect(() => {
		const handleFsChange = () => {
			setIsFullscreen(!!document.fullscreenElement);
		};
		document.addEventListener("fullscreenchange", handleFsChange);
		return () =>
			document.removeEventListener("fullscreenchange", handleFsChange);
	}, []);

	// Écouteur de clavier pour le menu admin
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key.toLowerCase() === "a") {
				setShowAdmin((prev) => !prev);
			}
			if (e.key === "Escape") {
				setShowAdmin(false);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const toggleFullscreen = () => {
		if (!document.fullscreenElement) {
			document.documentElement.requestFullscreen();
		} else {
			if (document.exitFullscreen) {
				document.exitFullscreen();
			}
		}
	};

	const updateParams = (newParams: Record<string, string | null>) => {
		const current = new URLSearchParams(Array.from(searchParams.entries()));
		for (const [key, value] of Object.entries(newParams)) {
			if (value === null || value === "realtime" || value === "all") {
				current.delete(key);
			} else {
				current.set(key, value);
			}
		}
		const search = current.toString();
		const query = search ? `?${search}` : "";
		router.push(`/competition/${id}/live-tv${query}`);
	};

	const allAvailableApparatuses = useMemo(() => {
		if (!liveData?.turnuses) return [];
		const set = new Set<string>();
		for (const t of liveData.turnuses) {
			for (const app of t.apparatuses) {
				set.add(app.apparatus);
			}
		}
		return Array.from(set).sort();
	}, [liveData]);

	const filteredTurnuses = useMemo(() => {
		if (!liveData?.turnuses) return [];

		let turnuses = liveData.turnuses;

		// Filter by turnus ID
		if (turnusIdFilter !== "realtime") {
			turnuses = turnuses.filter((t) => t._id === turnusIdFilter);
		}

		// Map and filter apparatuses inside turnuses
		return turnuses
			.map((t) => ({
				...t,
				apparatuses:
					apparatusFilter === "all"
						? t.apparatuses
						: t.apparatuses.filter((a) => a.apparatus === apparatusFilter),
			}))
			.filter((t) => t.apparatuses.length > 0);
	}, [liveData, turnusIdFilter, apparatusFilter]);

	if (!liveData) {
		return (
			<div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
				<div className="flex flex-col items-center gap-4">
					<img
						src="/icon.svg"
						alt="Podium"
						className="h-16 w-16 animate-pulse dark:invert"
					/>
					<p className="text-xl font-medium">Chargement du Live...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="relative flex h-screen w-full flex-col bg-background text-foreground overflow-hidden font-sans">
			{/* Header */}
			<header className="relative z-10 flex items-center justify-between px-8 py-4 bg-background/60 backdrop-blur-md border-b border-border">
				<div className="flex items-center gap-6">
					<div className="bg-primary p-2 rounded-xl">
						<img src="/icon.svg" alt="Podium" className="h-8 w-8 invert" />
					</div>
					<div>
						<h1 className="text-2xl font-black tracking-tighter uppercase italic leading-none mb-1">
							{liveData.competition.name}
						</h1>
						<div className="flex items-center gap-2 text-[10px] font-black text-primary tracking-[0.3em] uppercase">
							<span className="relative flex h-2 w-2">
								<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
								<span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
							</span>
							Direct
						</div>
					</div>
				</div>

				<div className="flex items-center gap-8">
					<div className="flex flex-col items-end">
						<div className="text-3xl font-black tabular-nums tracking-tighter">
							{now.toLocaleTimeString("fr-CH", {
								hour: "2-digit",
								minute: "2-digit",
							})}
						</div>
						<div className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
							{now.toLocaleDateString("fr-CH", {
								weekday: "long",
								day: "numeric",
								month: "long",
							})}
						</div>
					</div>
				</div>
			</header>

			{/* Zone principale */}
			<main
				className={`relative z-10 flex-1 p-6 overflow-hidden flex gap-8 ${cols > 1 ? "flex-row" : "flex-col"}`}
			>
				{filteredTurnuses.length === 0 ? (
					<div className="flex-1 flex items-center justify-center">
						<div className="text-center space-y-6 opacity-20">
							<img
								src="/icon.svg"
								alt="Podium"
								className="h-32 w-32 mx-auto dark:invert"
							/>
							<p className="text-2xl font-black uppercase tracking-[0.5em]">
								Aucun résultat actif
							</p>
						</div>
					</div>
				) : (
					filteredTurnuses.map((turnus) => (
						<div key={turnus._id} className="flex-1 flex flex-col min-w-0">
							{(cols > 1 ||
								filteredTurnuses.length > 1 ||
								turnus.totalRotations > 0) && (
								<div className="mb-4 flex items-center gap-4">
									<div className="h-px flex-1 bg-border" />
									<div className="flex items-center gap-2">
										<h2 className="text-lg font-black uppercase italic text-primary px-4 py-1 rounded-full border border-primary/20 bg-primary/5">
											{turnus.side || "Compétition"}
										</h2>
										{turnus.totalRotations > 0 && (
											<span className="text-xs font-black uppercase tracking-widest text-muted-foreground bg-muted px-3 py-1.5 rounded-full border border-border">
												Tour {turnus.rotationIndex} / {turnus.totalRotations}
											</span>
										)}
									</div>
									<div className="h-px flex-1 bg-border" />
								</div>
							)}

							<div
								className={`grid gap-4 flex-1 auto-rows-fr min-h-0 ${apparatusFilter !== "all" ? "grid-cols-1" : cols > 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-2"}`}
							>
								{turnus.apparatuses.map((app) => (
									<ApparatusCard
										key={app.apparatus}
										app={app}
										cols={apparatusFilter !== "all" ? 1 : cols}
										isLarge={apparatusFilter !== "all"}
									/>
								))}
								{cols === 1 &&
									apparatusFilter === "all" &&
									(turnus.apparatuses.length === 3 ||
										turnus.apparatuses.length === 5) && (
										<div className="flex items-center justify-center bg-card border border-border rounded-[2rem] opacity-20">
											<img
												src="/icon.svg"
												alt="Podium"
												className="h-24 w-24 dark:invert"
											/>
										</div>
									)}
							</div>
						</div>
					))
				)}
			</main>

			{/* Popup Admin */}
			<AnimatePresence>
				{showAdmin && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-6"
						onClick={() => setShowAdmin(false)}
					>
						<motion.div
							initial={{ scale: 0.9, y: 20 }}
							animate={{ scale: 1, y: 0 }}
							className="bg-popover border border-border p-8 rounded-[2rem] w-full max-w-xl shadow-2xl"
							onClick={(e) => e.stopPropagation()}
						>
							<div className="flex items-center justify-between mb-8">
								<div className="flex items-center gap-3">
									<Settings2 className="w-6 h-6 text-primary" />
									<h2 className="text-2xl font-black uppercase italic">
										Configuration TV
									</h2>
								</div>
								<button
									type="button"
									onClick={() => setShowAdmin(false)}
									className="p-2 hover:bg-muted rounded-full transition-colors"
								>
									<X className="w-6 h-6" />
								</button>
							</div>

							<div className="space-y-8">
								{/* Outils */}
								<div className="space-y-3">
									<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
										Outils
									</h3>
									<Button
										variant="outline"
										className="w-full h-12 font-bold gap-2"
										onClick={toggleFullscreen}
									>
										{isFullscreen ? (
											<Minimize className="w-4 h-4" />
										) : (
											<Maximize className="w-4 h-4" />
										)}
										{isFullscreen
											? "Quitter le plein écran"
											: "Passer en plein écran"}
									</Button>
								</div>

								<div className="grid grid-cols-2 gap-8">
									{/* Colonnes */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Mise en page
										</h3>
										<div className="grid grid-cols-1 gap-2">
											<Button
												variant={cols === 1 ? "default" : "outline"}
												className="h-12 font-bold"
												onClick={() => updateParams({ cols: "1" })}
											>
												1 Colonne
											</Button>
											<Button
												variant={cols === 2 ? "default" : "outline"}
												className="h-12 font-bold"
												onClick={() => updateParams({ cols: "2" })}
											>
												2 Colonnes
											</Button>
										</div>
									</div>

									{/* Engin Sélecteur */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Focalisation Engin
										</h3>
										<Select
											value={apparatusFilter}
											onValueChange={(value) =>
												updateParams({ apparatus: value })
											}
										>
											<SelectTrigger className="h-12 font-bold bg-muted border-border">
												<SelectValue placeholder="Tous les engins" />
											</SelectTrigger>
											<SelectContent className="bg-popover border-border text-popover-foreground">
												<SelectItem value="all" className="py-2">
													Tous les engins
												</SelectItem>
												<div className="h-px bg-border my-1" />
												{allAvailableApparatuses.map((app) => (
													<SelectItem key={app} value={app} className="py-2">
														{app}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>

								{/* Tournus Sélecteur */}
								<div className="space-y-3">
									<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
										Sélection du Tournus
									</h3>
									<Select
										value={turnusIdFilter}
										onValueChange={(value) => updateParams({ turnusId: value })}
									>
										<SelectTrigger className="h-12 font-bold bg-muted border-border">
											<SelectValue placeholder="Sélectionner l'affichage" />
										</SelectTrigger>
										<SelectContent className="bg-popover border-border text-popover-foreground">
											<SelectItem
												value="realtime"
												className="font-bold py-3 text-primary"
											>
												⏱️ Temps Réel (Auto)
											</SelectItem>
											<div className="h-px bg-border my-2" />
											{liveData.turnuses?.map((t) => (
												<SelectItem key={t._id} value={t._id} className="py-3">
													{t.side} -{" "}
													{t.startTime
														? new Date(t.startTime).toLocaleTimeString([], {
																hour: "2-digit",
																minute: "2-digit",
															})
														: "Initial"}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>

							<div className="mt-10 pt-6 border-t border-border text-center">
								<p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
									Appuyez sur <span className="text-primary">"A"</span> pour
									fermer
								</p>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

interface ApparatusData {
	apparatus: string;
	currentGymnast: {
		firstName: string;
		lastName: string;
		category: string;
		club: string;
	} | null;
	previousGymnast: {
		firstName: string;
		lastName: string;
		category: string;
		club: string;
	} | null;
	previousScore: number | null;
}

function ApparatusCard({
	app,
	cols,
	isLarge = false,
}: { app: ApparatusData; cols: number; isLarge?: boolean }) {
	return (
		<motion.div
			layout
			initial={{ opacity: 0, scale: 0.98 }}
			animate={{ opacity: 1, scale: 1 }}
			className="relative flex flex-col bg-card border border-border rounded-[2rem] overflow-hidden shadow-sm"
		>
			<div
				className={`${isLarge ? "p-12 lg:p-20" : "p-6 lg:p-8"} flex-1 flex flex-col min-h-0`}
			>
				{/* Header - Inversé pour mettre l'engin à droite */}
				<div className="flex items-center justify-between mb-4 lg:mb-6 flex-row-reverse">
					<div className="flex items-center gap-3 flex-row-reverse text-right">
						<div className="bg-muted p-2 rounded-xl border border-border">
							<Image
								src={`/icons/icon_${app.apparatus.toLowerCase()}.svg`}
								alt={app.apparatus}
								width={isLarge ? 64 : 24}
								height={isLarge ? 64 : 24}
								className="dark:invert"
							/>
						</div>
						<span
							className={`${isLarge ? "text-4xl lg:text-7xl" : "text-xl lg:text-3xl"} font-black italic tracking-tighter uppercase`}
						>
							{app.apparatus}
						</span>
					</div>
				</div>

				{/* Gymnaste Actuel */}
				<div
					className={`flex-1 flex flex-col min-h-0 ${cols > 1 ? "justify-end pt-4" : "justify-center"}`}
				>
					<AnimatePresence mode="wait">
						{app.currentGymnast ? (
							<motion.div
								key={`${app.apparatus}-${app.currentGymnast.lastName}`}
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -10 }}
								className="space-y-1 lg:space-y-2"
							>
								<div
									className={`text-primary font-black uppercase tracking-[0.4em] ${isLarge ? "text-xl mb-4" : "text-[10px] lg:text-xs"}`}
								>
									En cours
								</div>
								<h3
									className={`font-black leading-none tracking-tighter truncate whitespace-nowrap ${isLarge ? "text-6xl lg:text-9xl" : cols > 1 ? "text-2xl lg:text-4xl" : "text-3xl lg:text-5xl"}`}
								>
									{app.currentGymnast.lastName}
									<span className="text-primary">
										{" "}
										{app.currentGymnast.firstName}
									</span>
								</h3>
								<div
									className={`flex flex-col font-bold uppercase text-muted-foreground tracking-wider ${isLarge ? "text-2xl lg:text-4xl mt-6" : "text-xs lg:text-lg"}`}
								>
									<span>
										{app.currentGymnast.category} - {app.currentGymnast.club}
									</span>
								</div>
							</motion.div>
						) : (
							<div className="flex flex-col items-center justify-center py-6 opacity-10">
								<span
									className={`${isLarge ? "text-9xl" : "text-4xl lg:text-6xl"} font-black italic`}
								>
									---
								</span>
							</div>
						)}
					</AnimatePresence>
				</div>

				{/* Footer */}
				<div
					className={`mt-4 pt-4 border-t border-border ${isLarge ? "mt-12 pt-12" : ""}`}
				>
					<div className="flex items-center justify-between">
						<div className="flex flex-col min-w-0">
							<span
								className={`font-black text-muted-foreground uppercase tracking-[0.2em] mb-1 ${isLarge ? "text-xl" : "text-[9px]"}`}
							>
								Dernière Note
							</span>
							{app.previousGymnast ? (
								<div className="flex flex-col">
									<span
										className={`font-black truncate leading-tight ${isLarge ? "text-4xl lg:text-6xl mt-2" : "text-xl lg:text-2xl"}`}
									>
										{app.previousGymnast.lastName}{" "}
										{app.previousGymnast.firstName}
									</span>
								</div>
							) : (
								<span
									className={`${isLarge ? "text-2xl" : "text-xs"} font-bold text-muted-foreground uppercase italic`}
								>
									Aucun score
								</span>
							)}
						</div>

						<motion.div
							key={app.previousScore}
							initial={{ scale: 0.8, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							className={`font-black tabular-nums tracking-tighter ${isLarge ? "text-8xl lg:text-[12rem]" : "text-4xl lg:text-6xl"}`}
						>
							{app.previousScore ? app.previousScore.toFixed(2) : "0.00"}
						</motion.div>
					</div>
				</div>
			</div>
		</motion.div>
	);
}
