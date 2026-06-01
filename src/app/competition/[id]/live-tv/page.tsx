"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
	Activity,
	Maximize,
	Minimize,
	RotateCw,
	Settings2,
	X,
} from "lucide-react";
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
	const theme = searchParams.get("theme") || "dark";
	const initialScale = Number.parseFloat(searchParams.get("scale") || "1");
	const showHeader = searchParams.get("header") !== "false";

	// Nouveaux paramètres Carousel
	const carouselEnabled = searchParams.get("carousel") === "true";
	const carouselInterval = Number.parseInt(
		searchParams.get("interval") || "15",
	);

	// État local pour une mise à l'échelle fluide
	const [localScale, setLocalScale] = useState(initialScale);
	const [carouselIndex, setCarouselIndex] = useState(0);

	const liveData = useQuery(api.live.getLiveTV, { competitionId: compId });

	useEffect(() => {
		setLocalScale(initialScale);
	}, [initialScale]);

	useEffect(() => {
		const interval = setInterval(() => {
			setNow(new Date());
		}, 1000 * 60);
		return () => clearInterval(interval);
	}, []);

	// Logique du Carousel
	useEffect(() => {
		if (!carouselEnabled || !liveData?.turnuses) return;

		const interval = setInterval(() => {
			setCarouselIndex((prev) => prev + 1);
		}, carouselInterval * 1000);

		return () => clearInterval(interval);
	}, [carouselEnabled, carouselInterval, liveData]);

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
			if (
				value === null ||
				value === "realtime" ||
				value === "all" ||
				(key === "theme" && value === "dark") ||
				(key === "scale" && value === "1") ||
				(key === "header" && value === "true") ||
				(key === "carousel" && value === "false") ||
				(key === "interval" && value === "15")
			) {
				current.delete(key);
			} else {
				current.set(key, value);
			}
		}
		const search = current.toString();
		const query = search ? `?${search}` : "";
		router.replace(`/competition/${id}/live-tv${query}`, { scroll: false });
	};

	const handleScaleChange = (delta: number) => {
		const newScale = Math.min(Math.max(localScale + delta, 0.4), 4);
		const fixedScale = Number.parseFloat(newScale.toFixed(1));
		setLocalScale(fixedScale);
		updateParams({ scale: fixedScale.toString() });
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

		// Apply Carousel logic if enabled
		if (carouselEnabled) {
			// Flatten all apparatuses across all turnuses
			const allApparatuses = turnuses.flatMap((t) =>
				t.apparatuses.map((a) => ({ ...a, turnus: t })),
			);

			if (allApparatuses.length === 0) return [];

			// Pick one apparatus based on index
			const currentIndex = carouselIndex % allApparatuses.length;
			const targetApp = allApparatuses[currentIndex];

			if (!targetApp) return [];

			return [
				{
					...targetApp.turnus,
					apparatuses: [targetApp],
				},
			];
		}

		// Standard filtering
		return turnuses
			.map((t) => ({
				...t,
				apparatuses:
					apparatusFilter === "all"
						? t.apparatuses
						: t.apparatuses.filter((a) => a.apparatus === apparatusFilter),
			}))
			.filter((t) => t.apparatuses.length > 0);
	}, [
		liveData,
		turnusIdFilter,
		apparatusFilter,
		carouselEnabled,
		carouselIndex,
	]);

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
		<div
			className={`relative flex min-h-screen w-full flex-col overflow-x-hidden font-sans transition-colors duration-500 ${
				theme === "dark" ? "bg-slate-950 text-white" : "bg-white text-slate-950"
			}`}
			style={{ fontSize: `${localScale}rem` }}
		>
			{/* Header */}
			{showHeader && (
				<header
					className={`relative z-10 flex items-center justify-between px-[2em] py-[1em] backdrop-blur-md border-b transition-colors shrink-0 ${
						theme === "dark"
							? "bg-slate-900/60 border-slate-800 text-white"
							: "bg-white/60 border-slate-200 text-slate-950"
					}`}
				>
					<div className="flex items-center gap-[1.5em]">
						<div className="bg-primary p-[0.5em] rounded-[0.5em]">
							<Image
								src="/icon.svg"
								alt="Podium"
								width={32}
								height={32}
								className="invert w-[2em] h-[2em]"
							/>
						</div>
						<div>
							<h1 className="text-[1.5em] font-black tracking-tighter uppercase italic leading-none mb-[0.1em]">
								{liveData.competition.name}
							</h1>
							<div className="flex items-center gap-[0.5em] text-[0.4em] font-black text-primary tracking-[0.3em] uppercase">
								<span className="relative flex h-[1.5em] w-[1.5em]">
									<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
									<span className="relative inline-flex rounded-full h-full w-full bg-primary" />
								</span>
								Direct
								{carouselEnabled && (
									<>
										<span className="mx-[1em] opacity-30">|</span>
										<RotateCw className="w-[1.2em] h-[1.2em] animate-spin-slow text-blue-400" />
										Carousel
									</>
								)}
							</div>
						</div>
					</div>

					<div className="flex items-center gap-[2em]">
						<div className="flex flex-col items-end">
							<div className="text-[2em] font-black tabular-nums tracking-tighter">
								{now.toLocaleTimeString("fr-CH", {
									hour: "2-digit",
									minute: "2-digit",
								})}
							</div>
							<div className="text-[0.4em] font-bold text-muted-foreground uppercase tracking-[0.2em]">
								{now.toLocaleDateString("fr-CH", {
									weekday: "long",
									day: "numeric",
									month: "long",
								})}
							</div>
						</div>
					</div>
				</header>
			)}

			{/* Zone principale */}
			<main
				className={`relative z-10 flex-1 p-[1.5em] flex gap-[2em] ${cols > 1 && !carouselEnabled ? "flex-row" : "flex-col"}`}
			>
				{filteredTurnuses.length === 0 ? (
					<div className="flex-1 flex items-center justify-center">
						<div className="text-center space-y-[1.5em] opacity-20">
							<img
								src="/icon.svg"
								alt="Podium"
								className="h-[8em] w-[8em] mx-auto dark:invert"
							/>
							<p className="text-[1.5em] font-black uppercase tracking-[0.5em]">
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
								<div className="mb-[1em] flex items-center gap-[1em]">
									<div className="h-px flex-1 bg-border" />
									<div className="flex items-center gap-[0.5em]">
										<h2 className="text-[1.1em] font-black uppercase italic text-primary px-[1em] py-[0.25em] rounded-full border border-primary/20 bg-primary/5">
											{turnus.side || "Compétition"}
										</h2>
										{turnus.totalRotations > 0 && (
											<span className="text-[0.75em] font-black uppercase tracking-widest text-muted-foreground bg-muted px-[0.75em] py-[0.35em] rounded-full border border-border">
												Tour {turnus.rotationIndex} / {turnus.totalRotations}
											</span>
										)}
									</div>
									<div className="h-px flex-1 bg-border" />
								</div>
							)}

							<div
								className={`grid gap-[1em] flex-1 auto-rows-fr min-h-0 ${apparatusFilter !== "all" || carouselEnabled ? "grid-cols-1" : cols > 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-2"}`}
							>
								<AnimatePresence mode="wait">
									{turnus.apparatuses.map((app) => (
										<ApparatusCard
											key={`${turnus._id}-${app.apparatus}`}
											app={app}
											cols={
												apparatusFilter !== "all" || carouselEnabled ? 1 : cols
											}
											isLarge={apparatusFilter !== "all" || carouselEnabled}
											theme={theme as "dark" | "light"}
										/>
									))}
								</AnimatePresence>

								{cols === 1 &&
									apparatusFilter === "all" &&
									!carouselEnabled &&
									(turnus.apparatuses.length === 3 ||
										turnus.apparatuses.length === 5) && (
										<div className="flex items-center justify-center bg-card border border-border rounded-[2em] opacity-20">
											<img
												src="/icon.svg"
												alt="Podium"
												className="h-[6em] w-[6em] dark:invert"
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
						className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-6"
						onClick={() => setShowAdmin(false)}
						style={{ fontSize: "1rem" }}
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
									<h2 className="text-2xl font-black uppercase italic text-foreground">
										Configuration TV
									</h2>
								</div>
								<button
									type="button"
									onClick={() => setShowAdmin(false)}
									className="p-2 hover:bg-muted rounded-full transition-colors text-foreground"
								>
									<X className="w-6 h-6" />
								</button>
							</div>

							<div className="space-y-8">
								{/* Outils & Thème */}
								<div className="grid grid-cols-2 gap-4">
									<Button
										variant="outline"
										className="h-12 font-bold gap-2 text-foreground"
										onClick={toggleFullscreen}
									>
										{isFullscreen ? (
											<Minimize className="w-4 h-4" />
										) : (
											<Maximize className="w-4 h-4" />
										)}
										Plein écran
									</Button>
									<Button
										variant={theme === "dark" ? "default" : "outline"}
										className="h-12 font-bold gap-2 text-foreground"
										onClick={() =>
											updateParams({
												theme: theme === "dark" ? "light" : "dark",
											})
										}
									>
										Mode {theme === "dark" ? "Sombre" : "Clair"}
									</Button>
								</div>

								{/* Carousel Settings */}
								<div className="p-4 bg-muted/50 rounded-2xl border border-border space-y-4">
									<div className="flex items-center justify-between">
										<div className="flex items-center gap-2">
											<RotateCw
												className={`w-5 h-5 ${carouselEnabled ? "text-blue-500 animate-spin-slow" : "text-muted-foreground"}`}
											/>
											<h3 className="font-bold text-foreground">
												Mode Carousel (Auto-rotation)
											</h3>
										</div>
										<Button
											variant={carouselEnabled ? "default" : "outline"}
											size="sm"
											onClick={() =>
												updateParams({
													carousel: carouselEnabled ? "false" : "true",
												})
											}
										>
											{carouselEnabled ? "Désactiver" : "Activer"}
										</Button>
									</div>

									{carouselEnabled && (
										<div className="flex items-center gap-4 pt-2 border-t border-border">
											<span className="text-sm font-medium text-muted-foreground">
												Temps par engin :
											</span>
											<Select
												value={carouselInterval.toString()}
												onValueChange={(val) => updateParams({ interval: val })}
											>
												<SelectTrigger className="w-32 h-10 text-foreground">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{[5, 10, 15, 20, 30, 45, 60].map((sec) => (
														<SelectItem key={sec} value={sec.toString()}>
															{sec} secondes
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</div>
									)}
								</div>

								<div className="grid grid-cols-2 gap-8">
									{/* Mise en page */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Mise en page
										</h3>
										<div className="grid grid-cols-1 gap-2">
											<Button
												variant={cols === 1 ? "default" : "outline"}
												className="h-12 font-bold text-foreground"
												disabled={carouselEnabled}
												onClick={() => updateParams({ cols: "1" })}
											>
												1 Colonne
											</Button>
											<Button
												variant={cols === 2 ? "default" : "outline"}
												className="h-12 font-bold text-foreground"
												disabled={carouselEnabled}
												onClick={() => updateParams({ cols: "2" })}
											>
												2 Colonnes
											</Button>
										</div>
									</div>

									{/* Taille & Header */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Affichage
										</h3>
										<div className="flex flex-col gap-2">
											<div className="flex items-center gap-2">
												<Button
													variant="outline"
													size="icon"
													className="h-10 w-10 text-foreground"
													onClick={() => handleScaleChange(-0.1)}
												>
													-
												</Button>
												<span className="flex-1 text-center font-bold text-foreground">
													{(localScale * 100).toFixed(0)}%
												</span>
												<Button
													variant="outline"
													size="icon"
													className="h-10 w-10 text-foreground"
													onClick={() => handleScaleChange(0.1)}
												>
													+
												</Button>
											</div>
											<Button
												variant={showHeader ? "default" : "outline"}
												className="h-10 font-bold text-foreground"
												onClick={() =>
													updateParams({
														header: showHeader ? "false" : "true",
													})
												}
											>
												{showHeader ? "Masquer Entête" : "Afficher Entête"}
											</Button>
										</div>
									</div>
								</div>

								<div className="grid grid-cols-2 gap-8">
									{/* Engin Sélecteur */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Focalisation Engin
										</h3>
										<Select
											disabled={carouselEnabled}
											value={apparatusFilter}
											onValueChange={(value) =>
												updateParams({ apparatus: value })
											}
										>
											<SelectTrigger className="h-12 font-bold bg-muted border-border text-foreground">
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

									{/* Tournus Sélecteur */}
									<div className="space-y-3">
										<h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
											Tournus
										</h3>
										<Select
											value={turnusIdFilter}
											onValueChange={(value) =>
												updateParams({ turnusId: value })
											}
										>
											<SelectTrigger className="h-12 font-bold bg-muted border-border text-foreground">
												<SelectValue placeholder="Sél. Tournus" />
											</SelectTrigger>
											<SelectContent className="bg-popover border-border text-popover-foreground">
												<SelectItem
													value="realtime"
													className="font-bold py-3 text-primary"
												>
													⏱️ Auto
												</SelectItem>
												<div className="h-px bg-border my-2" />
												{liveData.turnuses?.map((t) => (
													<SelectItem
														key={t._id}
														value={t._id}
														className="py-3"
													>
														{t.side}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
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
	theme,
}: {
	app: ApparatusData;
	cols: number;
	isLarge?: boolean;
	theme: "dark" | "light";
}) {
	return (
		<motion.div
			layout
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -20 }}
			transition={{ duration: 0.5 }}
			className={`relative flex flex-col border border-border rounded-[2em] overflow-hidden shadow-sm transition-colors duration-500 ${
				theme === "dark" ? "bg-slate-900/40" : "bg-slate-50/40"
			}`}
		>
			<div
				className={`${isLarge ? "p-[4em] lg:p-[5em]" : "p-[1.5em] lg:p-[2em]"} flex-1 flex flex-col min-h-0`}
			>
				{/* Header */}
				<div className="flex items-center justify-between mb-[1em] flex-row-reverse">
					<div className="flex items-center gap-[0.75em] flex-row-reverse text-right">
						<div className="bg-muted p-[0.5em] rounded-[0.75em] border border-border">
							<Image
								src={`/icons/icon_${app.apparatus.toLowerCase()}.svg`}
								alt={app.apparatus}
								width={64}
								height={64}
								className={`w-[2em] h-[2em] lg:w-[3em] lg:h-[3em] ${theme === "dark" ? "invert grayscale brightness-200" : ""}`}
							/>
						</div>
						<span
							className={`${isLarge ? "text-[3em] lg:text-[4.5em]" : "text-[1.5em] lg:text-[2em]"} font-black italic tracking-tighter uppercase leading-none`}
						>
							{app.apparatus}
						</span>
					</div>
				</div>

				{/* Gymnaste Actuel */}
				<div
					className={`flex-1 flex flex-col min-h-0 ${cols > 1 ? "justify-end pt-[1em]" : "justify-center"}`}
				>
					<AnimatePresence mode="wait">
						{app.currentGymnast ? (
							<motion.div
								key={`${app.apparatus}-${app.currentGymnast.lastName}`}
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -10 }}
								className="space-y-[0.5em]"
							>
								<div
									className={`text-primary font-black uppercase tracking-[0.4em] ${isLarge ? "text-[1em] mb-[1em]" : "text-[0.5em] lg:text-[0.6em]"}`}
								>
									En cours
								</div>
								<h3
									className={`font-black leading-none tracking-tighter truncate whitespace-nowrap ${isLarge ? "text-[4em] lg:text-[6em]" : cols > 1 ? "text-[1.5em] lg:text-[2em]" : "text-[2em] lg:text-[3em]"}`}
								>
									{app.currentGymnast.lastName}
									<span className="text-primary">
										{" "}
										{app.currentGymnast.firstName}
									</span>
								</h3>
								<div
									className={`flex flex-col font-bold uppercase text-muted-foreground tracking-wider ${isLarge ? "text-[1.5em] lg:text-[2em] mt-[1em]" : "text-[0.75em] lg:text-[1em]"}`}
								>
									<span>
										{app.currentGymnast.category} - {app.currentGymnast.club}
									</span>
								</div>
							</motion.div>
						) : (
							<div className="flex flex-col items-center justify-center py-[1.5em] opacity-10">
								<span
									className={`${isLarge ? "text-[6em]" : "text-[3em] lg:text-[4em]"} font-black italic`}
								>
									---
								</span>
							</div>
						)}
					</AnimatePresence>
				</div>

				{/* Footer */}
				<div
					className={`mt-[1em] pt-[1em] border-t border-border ${isLarge ? "mt-[2em] pt-[2em]" : ""}`}
				>
					<div className="flex items-center justify-between">
						<div className="flex flex-col min-w-0">
							<span
								className={`font-black text-muted-foreground uppercase tracking-[0.2em] mb-[0.25em] ${isLarge ? "text-[1.25em]" : "text-[0.6em]"}`}
							>
								Dernière Note
							</span>
							{app.previousGymnast ? (
								<div className="flex flex-col">
									<span
										className={`font-black truncate leading-tight ${isLarge ? "text-[2.5em] lg:text-[3.5em] mt-[0.25em]" : "text-[1.25em] lg:text-[1.5em]"}`}
									>
										{app.previousGymnast.lastName}{" "}
										{app.previousGymnast.firstName}
									</span>
								</div>
							) : (
								<span
									className={`${isLarge ? "text-[2.5em]" : "text-[1.25em]"} font-bold text-muted-foreground uppercase italic`}
								>
									Aucun score
								</span>
							)}
						</div>

						<motion.div
							key={app.previousScore}
							initial={{ scale: 0.8, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							className={`font-black tabular-nums tracking-tighter ${isLarge ? "text-[5em] lg:text-[8em]" : "text-[2.5em] lg:text-[3.5em]"}`}
						>
							{app.previousScore ? app.previousScore.toFixed(2) : "0.00"}
						</motion.div>
					</div>
				</div>
			</div>
		</motion.div>
	);
}
