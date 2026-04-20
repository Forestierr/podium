"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React, { useMemo } from "react";

const APPARATUS_ORDER = ["RE", "SOL", "AB", "ST", "BP"];

export default function LiveTVPage({
	params,
}: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const compId = id as Id<"competition">;

	const liveData = useQuery(api.live.getLiveTV, { competitionId: compId });

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: compId,
	});

	const orderedApparatuses = useMemo(() => {
		// Create a map of existing data
		const dataMap = new Map(
			liveData?.apparatuses?.map((app) => [app.apparatus, app]) || [],
		);

		// Always return all apparatuses in order, even if data is missing (skeleton)
		return APPARATUS_ORDER.map((apparatus) => {
			return (
				dataMap.get(apparatus) || {
					apparatus,
					currentGymnast: null,
					previousGymnast: null,
					previousScore: null,
				}
			);
		});
	}, [liveData]);

	// Full page loading state
	if (competition === undefined) {
		return (
			<div className="flex h-screen w-screen flex-col bg-background text-foreground overflow-hidden p-6">
				<div className="grid flex-1 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">
					{[1, 2, 3, 4, 5, 6].map((i) => (
						<div
							key={i}
							className="bg-muted/30 border border-border/50 rounded-3xl animate-pulse"
						/>
					))}
				</div>
			</div>
		);
	}

	const showLogoInGrid = orderedApparatuses.length === 5;

	return (
		<div className="flex h-screen w-screen flex-col bg-background text-foreground overflow-hidden p-4 lg:p-6">
			{/* Minimal Logo outside if not in grid */}
			{!showLogoInGrid && (
				<div className="flex justify-end mb-2">
					<img
						src="/icon-text.svg"
						alt="Podium"
						className="h-6 w-auto dark:invert opacity-40"
					/>
				</div>
			)}

			{/* Grid - using gap-4 and min-h-0 to ensure no overflow */}
			<div className="grid flex-1 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr min-h-0">
				{orderedApparatuses.map((app) => (
					<motion.div
						key={app.apparatus}
						layout
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						className="relative flex flex-col bg-card/50 border border-border rounded-2xl lg:rounded-3xl overflow-hidden min-h-0"
					>
						{/* Apparatus Header Icon */}
						<div className="absolute top-3 right-3 lg:top-4 lg:right-4 bg-primary/10 p-2 lg:p-3 rounded-xl lg:rounded-2xl border border-primary/20">
							<Image
								src={`/icons/icon_${app.apparatus.toLowerCase()}.svg`}
								alt={app.apparatus}
								width={32}
								height={32}
								className="opacity-90 lg:w-[48px] lg:h-[48px]"
							/>
						</div>

						<div className="p-4 lg:p-8 flex-1 flex flex-col min-h-0">
							<div className="text-muted-foreground font-bold text-lg lg:text-2xl mb-2 lg:mb-6 flex items-center gap-2">
								<span
									className={`w-1.5 h-1.5 lg:w-2 lg:h-2 rounded-full bg-primary ${app.currentGymnast ? "animate-pulse" : ""}`}
								/>
								{app.apparatus}
							</div>

							<div className="flex-1 flex flex-col justify-center min-h-0">
								{liveData === undefined ? (
									// Apparatus skeleton
									<div className="space-y-2 lg:space-y-4">
										<div className="h-8 lg:h-12 w-3/4 bg-muted/50 rounded-lg lg:rounded-xl animate-pulse" />
										<div className="h-4 lg:h-6 w-1/2 bg-muted/50 rounded-md lg:rounded-lg animate-pulse" />
									</div>
								) : app.currentGymnast ? (
									<AnimatePresence mode="wait">
										<motion.div
											key={`${app.apparatus}-${app.currentGymnast.lastName}`}
											initial={{ opacity: 0, x: -20 }}
											animate={{ opacity: 1, x: 0 }}
											exit={{ opacity: 0, x: 20 }}
											className="space-y-1 lg:space-y-2"
										>
											<h2 className="text-2xl lg:text-4xl xl:text-5xl font-black leading-tight line-clamp-2">
												{app.currentGymnast.lastName.toUpperCase()}{" "}
												<span className="text-primary">
													{app.currentGymnast.firstName}
												</span>
											</h2>
											<div className="flex flex-col text-sm lg:text-xl xl:text-2xl text-muted-foreground font-semibold uppercase tracking-wide">
												<span className="truncate">
													{app.currentGymnast.category}
												</span>
												<span className="text-muted-foreground/60 truncate">
													{app.currentGymnast.club}
												</span>
											</div>
										</motion.div>
									</AnimatePresence>
								) : (
									<div className="text-muted-foreground italic text-xl lg:text-2xl font-bold uppercase tracking-widest opacity-30">
										Attente...
									</div>
								)}
							</div>

							{/* Previous Score */}
							<div className="mt-auto pt-2 lg:pt-6 border-t border-border/50">
								{liveData === undefined ? (
									<div className="flex justify-between items-end animate-pulse">
										<div className="h-6 lg:h-10 w-24 lg:w-32 bg-muted/50 rounded-lg" />
										<div className="h-8 lg:h-12 w-12 lg:w-16 bg-muted/50 rounded-lg" />
									</div>
								) : app.previousGymnast ? (
									<div className="flex items-center justify-between">
										<div className="flex flex-col min-w-0">
											<span className="text-[10px] lg:text-sm font-bold text-muted-foreground uppercase tracking-widest">
												Précédent
											</span>
											<span className="text-sm lg:text-lg font-bold truncate">
												{app.previousGymnast.lastName}{" "}
												{app.previousGymnast.firstName}
											</span>
										</div>
										<div className="flex flex-col items-end flex-shrink-0">
											<span className="text-[10px] lg:text-sm font-bold text-muted-foreground uppercase tracking-widest">
												Note
											</span>
											<motion.span
												key={app.previousScore}
												initial={{ scale: 1.2 }}
												animate={{ scale: 1 }}
												className="text-2xl lg:text-4xl font-black tabular-nums"
											>
												{app.previousScore
													? app.previousScore.toFixed(2)
													: "?.??"}
											</motion.span>
										</div>
									</div>
								) : (
									<div className="flex items-center justify-between opacity-10 grayscale">
										<div className="flex flex-col">
											<span className="text-[10px] lg:text-sm font-bold uppercase tracking-widest">
												Précédent
											</span>
											<span className="text-sm lg:text-lg font-bold">---</span>
										</div>
										<div className="flex flex-col items-end">
											<span className="text-[10px] lg:text-sm font-bold uppercase tracking-widest">
												Note
											</span>
											<span className="text-2xl lg:text-4xl font-black tabular-nums">
												0.00
											</span>
										</div>
									</div>
								)}
							</div>
						</div>
					</motion.div>
				))}

				{/* 6th slot Logo if 5 apparatuses */}
				{showLogoInGrid && (
					<div className="flex items-center justify-center bg-card/20 border border-border/30 rounded-3xl overflow-hidden p-8">
						<img
							src="/icon-text.svg"
							alt="Podium"
							className="w-full max-w-[280px] h-auto dark:invert opacity-30"
						/>
					</div>
				)}
			</div>
		</div>
	);
}
