"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
	Award,
	Eye,
	EyeOff,
	Maximize,
	Medal,
	Minimize,
	Moon,
	Settings2,
	Sun,
	Trophy,
	Users,
	X,
} from "lucide-react";
import React, {
	useEffect,
	useMemo,
	useRef,
	useState,
	useLayoutEffect,
} from "react";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Slider } from "~/components/ui/slider";
import { Switch } from "~/components/ui/switch";

interface AthleteResult {
	id: Id<"gymnast">;
	firstName: string;
	lastName: string;
	club: string | null;
	total: number;
	rank: number;
	categoryId: Id<"category">;
}

export default function ResultTVPage({
	params,
}: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const compId = id as Id<"competition">;

	const [showAdmin, setShowAdmin] = useState(false);
	const [isFullscreen, setIsFullscreen] = useState(false);

	// Local overrides for display settings
	const [localTheme, setLocalTheme] = useState<"dark" | "light" | null>(null);
	const [localScale, setLocalScale] = useState<number | null>(null);
	const [localShowHeader, setLocalShowHeader] = useState<boolean | null>(null);
	const [manualMaxDistinctions, setManualMaxDistinctions] = useState<
		number | null
	>(null);

	const control = useQuery(api.display_control.getDisplayControl, {
		competitionId: compId,
	});

	const categories = useQuery(api.category.listCategory);
	const currentCategoryName = useMemo(() => {
		if (!categories || !control?.categoryId) return null;
		return categories.find((c: { _id: string }) => c._id === control.categoryId)
			?.name;
	}, [categories, control?.categoryId]);

	const resultsData = useQuery(
		api.results.categoryResults,
		control?.categoryId
			? { competitionId: compId, categoryId: control.categoryId }
			: "skip",
	) as AthleteResult[] | undefined;

	// Resolve effective settings (Local > Remote > Default)
	const theme = localTheme || control?.theme || "dark";
	const scale = localScale || control?.scale || 1;
	const showHeader =
		localShowHeader !== null ? localShowHeader : control?.showHeader !== false;
	const revealIndex = control?.revealIndex ?? 0;

	const [calculatedMaxDistinctions, setCalculatedMaxDistinctions] = useState(5);
	const listContainerRef = useRef<HTMLDivElement>(null);

	const effectiveMaxDistinctions =
		manualMaxDistinctions || calculatedMaxDistinctions;

	const isPodiumPhase = revealIndex <= 3;

	// Automatic calculation of space
	useLayoutEffect(() => {
		if (isPodiumPhase || !listContainerRef.current) return;

		const updateAvailableSpace = () => {
			if (!listContainerRef.current) return;
			const containerHeight = listContainerRef.current.clientHeight;
			const estimatedRowHeight = 85 * scale;
			const count = Math.floor(containerHeight / estimatedRowHeight);
			setCalculatedMaxDistinctions(Math.max(1, count - 1));
		};

		updateAvailableSpace();
		const observer = new ResizeObserver(updateAvailableSpace);
		observer.observe(listContainerRef.current);
		return () => observer.disconnect();
	}, [isPodiumPhase, scale]);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key.toLowerCase() === "a") setShowAdmin((prev) => !prev);
			if (e.key === "Escape") setShowAdmin(false);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	useEffect(() => {
		const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
		document.addEventListener("fullscreenchange", handleFsChange);
		return () =>
			document.removeEventListener("fullscreenchange", handleFsChange);
	}, []);

	const toggleFullscreen = () => {
		if (!document.fullscreenElement)
			document.documentElement.requestFullscreen();
		else if (document.exitFullscreen) document.exitFullscreen();
	};

	const isRevealed = (rank: number) => {
		if (control?.mode === "standard") return rank <= revealIndex;
		if (rank === 3) return revealIndex >= 1;
		if (rank === 2) return revealIndex >= 2;
		if (rank === 1) return revealIndex >= 3;
		return rank <= revealIndex;
	};

	const top3 = resultsData?.slice(0, 3) || [];
	const allDistinctions = resultsData?.slice(3) || [];
	const distinctionsRevealed = allDistinctions.filter((a) =>
		isRevealed(a.rank),
	);

	const visibleDistinctions = useMemo(() => {
		if (!resultsData) return [];
		if (
			revealIndex <= resultsData.length &&
			distinctionsRevealed.length > effectiveMaxDistinctions
		) {
			return distinctionsRevealed.slice(
				distinctionsRevealed.length - effectiveMaxDistinctions,
			);
		}
		return distinctionsRevealed;
	}, [
		distinctionsRevealed,
		revealIndex,
		resultsData,
		effectiveMaxDistinctions,
	]);

	if (!control || !control.categoryId || !resultsData) {
		return (
			<div className="h-screen w-full flex items-center justify-center bg-slate-950 text-white overflow-hidden">
				<div className="text-center space-y-4 opacity-50">
					<Trophy className="w-20 h-20 mx-auto animate-pulse" />
					<p className="text-2xl font-black uppercase tracking-widest">
						En attente de la cérémonie...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div
			className={`relative flex h-screen w-full flex-col overflow-hidden font-sans transition-colors duration-500 ${
				theme === "dark" ? "bg-slate-950 text-white" : "bg-white text-slate-950"
			}`}
			style={{ fontSize: `${scale}rem` }}
		>
			{/* Header */}
			{showHeader && (
				<header
					className={`relative z-10 flex items-center justify-between px-[2em] py-[1em] border-b transition-colors shrink-0 ${
						theme === "dark"
							? "bg-slate-900/40 border-slate-800"
							: "bg-slate-50 border-slate-200"
					}`}
				>
					<div className="flex items-center gap-[1.5em]">
						<div className="bg-primary p-[0.5em] rounded-full">
							<Medal className="w-[2em] h-[2em] text-slate-950" />
						</div>
						<div>
							<h1 className="text-[1.5em] font-black uppercase italic tracking-tighter leading-none mb-1">
								Résultats Officiels
							</h1>
							<div className="text-[0.6em] font-bold text-primary uppercase tracking-[0.2em]">
								{isPodiumPhase ? "Remise des médailles" : "Classement Complet"}
							</div>
						</div>
					</div>
					<div className="text-right">
						<h2 className="text-[2em] font-black text-primary leading-none uppercase tracking-tighter">
							{currentCategoryName || "..."}
						</h2>
					</div>
				</header>
			)}

			{/* Main Content */}
			<div className="flex-1 flex flex-col p-[2.5em] min-h-0 overflow-hidden relative">
				<AnimatePresence mode="wait">
					{isPodiumPhase ? (
						<motion.div
							key="podium-view"
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, y: -50 }}
							className="absolute inset-0 flex justify-center items-center gap-[4em] p-[4em] pb-[8em]"
						>
							{top3[1] && isRevealed(2) && (
								<PodiumCircle
									rank={2}
									athlete={top3[1]}
									delay={0.1}
									offset="-32px"
									color="text-gray-600 bg-gray-100"
									theme={theme}
								/>
							)}
							{top3[0] && isRevealed(1) && (
								<PodiumCircle
									rank={1}
									athlete={top3[0]}
									delay={0.2}
									offset="0px"
									color="text-yellow-600 bg-yellow-100"
									theme={theme}
								/>
							)}
							{top3[2] && isRevealed(3) && (
								<PodiumCircle
									rank={3}
									athlete={top3[2]}
									delay={0}
									offset="-32px"
									color="text-orange-600 bg-orange-100"
									theme={theme}
								/>
							)}
							{!isRevealed(1) && !isRevealed(2) && !isRevealed(3) && (
								<div className="text-6xl text-center">
									Les résultats de la catégorie{" "}
									<span className="text-primary font-bold">
										{currentCategoryName || "..."}{" "}
									</span>{" "}
									vont bientôt commencer !
								</div>
							)}
						</motion.div>
					) : (
						<motion.div
							key="list-view"
							initial={{ opacity: 0, y: 50 }}
							animate={{ opacity: 1, y: 0 }}
							className="flex-1 flex flex-col min-h-0"
						>
							<div
								ref={listContainerRef}
								className="flex-1 overflow-hidden relative"
							>
								<div className="space-y-[0.6em]">
									{top3.map((athlete) => (
										<motion.div
											key={athlete.id}
											layout
											className="flex items-center justify-between p-[1em] rounded-[1.2em] border border-primary/40 bg-primary/15 ring-1 ring-primary/20 shadow-lg"
										>
											<div className="flex items-center gap-[1.5em]">
												<span className="text-[1.8em] font-black italic w-[2em] text-slate-500">
													{athlete.rank}
												</span>
												<div>
													<div className="text-[1.5em] font-bold uppercase text-foreground leading-none">
														<span
															className={`${
																theme === "dark" ? "text-white" : "text-black"
															}`}
														>
															{athlete.lastName}{" "}
														</span>
														<span className="text-primary">
															{athlete.firstName}
														</span>
													</div>
													<div className="text-[0.8em] text-slate-400 font-bold uppercase tracking-wider mt-1">
														{athlete.club}
													</div>
												</div>
											</div>
											<div className="text-[2em] font-black tabular-nums text-primary">
												{athlete.total.toFixed(2)}
											</div>
										</motion.div>
									))}

									{visibleDistinctions.length > 0 && (
										<div className="py-[1em] flex items-center gap-[1.5em] opacity-30">
											<div className="h-px flex-1 bg-current" />
											<span className="text-[1em] font-black uppercase tracking-[0.3em]">
												Distinctions
											</span>
											<div className="h-px flex-1 bg-current" />
										</div>
									)}

									<AnimatePresence initial={false}>
										{visibleDistinctions.map((athlete) => (
											<motion.div
												key={athlete.id}
												layout
												initial={{ opacity: 0, height: 0, x: 20 }}
												animate={{ opacity: 1, height: "auto", x: 0 }}
												exit={{
													opacity: 0,
													height: 0,
													x: -20,
													transition: { duration: 0.2 },
												}}
												className={`flex items-center justify-between p-[1em] rounded-[1.2em] border transition-colors ${
													theme === "dark"
														? "bg-slate-900/50 border-slate-800"
														: "bg-slate-50 border-slate-200"
												}`}
											>
												<div className="flex items-center gap-[1.5em]">
													<span className="text-[1.8em] font-black italic w-[2em] text-slate-500">
														{athlete.rank}
													</span>
													<div>
														<div className="text-[1.4em] font-bold uppercase">
															{athlete.lastName}{" "}
															<span className="text-primary">
																{athlete.firstName}
															</span>
														</div>
														<div className="text-[0.8em] text-slate-400 font-bold uppercase tracking-wider">
															{athlete.club}
														</div>
													</div>
												</div>
												<div className="text-[1.8em] font-black tabular-nums">
													{athlete.total.toFixed(2)}
												</div>
											</motion.div>
										))}
									</AnimatePresence>
								</div>
							</div>
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			{/* Local Settings Popup (A) */}
			<AnimatePresence>
				{showAdmin && (
					<button
						type="button"
						className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm cursor-default"
						style={{ fontSize: "1rem" }}
						onClick={() => setShowAdmin(false)}
					>
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							className="bg-popover border border-border p-8 rounded-[2rem] w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh] cursor-auto"
							onClick={(e) => e.stopPropagation()}
						>
							<div className="flex justify-between items-center mb-8 text-foreground">
								<div className="flex items-center gap-3">
									<Settings2 className="w-6 h-6 text-primary" />
									<h2 className="text-2xl font-black uppercase italic">
										Réglages TV
									</h2>
								</div>
								<Button
									variant="ghost"
									size="icon"
									onClick={() => setShowAdmin(false)}
								>
									<X className="w-6 h-6" />
								</Button>
							</div>

							<div className="space-y-8 text-foreground">
								{/* Mode & Fullscreen */}
								<div className="grid grid-cols-2 gap-4">
									<Button
										variant="outline"
										className="h-12 font-bold gap-2"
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
										className="h-12 font-bold gap-2"
										onClick={() =>
											setLocalTheme(theme === "dark" ? "light" : "dark")
										}
									>
										{theme === "dark" ? (
											<Moon className="w-4 h-4" />
										) : (
											<Sun className="w-4 h-4" />
										)}
										Mode {theme === "dark" ? "Sombre" : "Clair"}
									</Button>
								</div>

								{/* Header Toggle */}
								<div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl border border-border">
									<div className="flex items-center gap-3">
										{showHeader ? (
											<Eye className="text-primary" />
										) : (
											<EyeOff className="text-muted-foreground" />
										)}
										<Label className="font-bold">Afficher l'entête</Label>
									</div>
									<Switch
										checked={showHeader}
										onCheckedChange={(val) => setLocalShowHeader(val)}
									/>
								</div>

								{/* Zoom / Scale */}
								<div className="space-y-4">
									<div className="flex justify-between items-center">
										<Label className="font-black uppercase tracking-widest text-xs text-muted-foreground">
											Zoom Interface
										</Label>
										<span className="font-bold text-primary">
											{(scale * 100).toFixed(0)}%
										</span>
									</div>
									<Slider
										value={[scale]}
										min={0.4}
										max={3}
										step={0.1}
										onValueChange={(val) => {
											const newVal = val[0];
											if (newVal !== undefined) setLocalScale(newVal);
										}}
									/>
								</div>

								{/* Max Distinctions override */}
								<div className="space-y-4">
									<div className="flex justify-between items-center">
										<Label className="font-black uppercase tracking-widest text-xs text-muted-foreground">
											Lignes Distinctions
										</Label>
										<span className="font-bold text-primary">
											{effectiveMaxDistinctions}
										</span>
									</div>
									<Slider
										value={[effectiveMaxDistinctions]}
										min={1}
										max={20}
										step={1}
										onValueChange={(val) => {
											const newVal = val[0];
											if (newVal !== undefined)
												setManualMaxDistinctions(newVal);
										}}
									/>
									<div className="flex justify-between">
										<Button
											variant="ghost"
											size="sm"
											className="text-[10px] h-auto p-0 underline"
											onClick={() => setManualMaxDistinctions(null)}
										>
											Réinitialiser (Auto)
										</Button>
										<p className="text-[10px] text-muted-foreground italic">
											Auto calculé : {calculatedMaxDistinctions} lignes
										</p>
									</div>
								</div>

								<div className="pt-6 border-t border-border flex gap-2">
									<Button
										variant="ghost"
										className="flex-1 text-xs"
										onClick={() => {
											setLocalTheme(null);
											setLocalScale(null);
											setLocalShowHeader(null);
											setManualMaxDistinctions(null);
										}}
									>
										Effacer les réglages locaux
									</Button>
								</div>
							</div>
						</motion.div>
					</button>
				)}
			</AnimatePresence>
		</div>
	);
}

function PodiumCircle({
	rank,
	athlete,
	delay,
	offset,
	color,
	theme,
}: {
	rank: number;
	athlete: AthleteResult;
	delay: number;
	offset: string;
	color: string;
	theme: string;
}) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay }}
			className="flex flex-col items-center"
			style={{ marginBottom: offset }}
		>
			<div
				className={`w-[6em] h-[6em] rounded-full flex items-center justify-center shadow-xl border-4 ${color} ${theme === "dark" ? "border-slate-800" : "border-white"}`}
			>
				<Medal className="w-[3em] h-[3em]" />
			</div>
			<p className="font-black text-[2em] mt-[0.5em] text-center uppercase tracking-tighter">
				{athlete.lastName}{" "}
				<span className="text-primary">{athlete.firstName}</span>
			</p>
			<p className="text-[1.1em] text-muted-foreground font-bold uppercase tracking-widest text-center">
				{athlete.club}
			</p>
			<p className="text-[3em] font-black text-primary mt-[0.2em] tabular-nums">
				{athlete.total.toFixed(2)}
			</p>
			<div
				className={`mt-[1em] px-[1.5em] py-[0.2em] rounded-full text-[1.2em] font-black italic ${color}`}
			>
				RANG {rank}
			</div>
		</motion.div>
	);
}
