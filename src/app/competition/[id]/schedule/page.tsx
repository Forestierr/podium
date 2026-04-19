"use client";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
	Calendar,
	ChevronDown,
	Clock,
	LayoutGrid,
	MapPin,
	User,
} from "lucide-react";
import React, { useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

interface GymnastData {
	_id: string;
	firstName: string;
	lastName: string;
	category?: string;
	clubId: string;
	birthYear: string;
}

interface GroupData {
	_id: string;
	apparatusCurrent: string;
	gymnastsId: string[];
}

interface TurnusData {
	_id: string;
	date: string;
	startTime: number;
	endTime: number;
	side: string;
	groups: GroupData[];
	gymnasts: GymnastData[];
	societies: Array<{ _id: string; name: string }>;
	competition?: {
		name: string;
		location: string;
		startDate: string;
		endDate: string;
	} | null;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const schedule = useQuery(api.schedule.schedule, {
		competitionId: id as Id<"competition">,
	});

	// State to track which groups are expanded
	const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
		{},
	);

	const toggleGroup = (groupId: string) => {
		setExpandedGroups((prev) => ({
			...prev,
			[groupId]: !prev[groupId],
		}));
	};

	if (schedule === undefined) {
		return (
			<div className="flex items-center justify-center min-h-[50vh]">
				<div className="animate-pulse flex flex-col items-center">
					<div className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
					<div className="h-4 w-48 bg-muted rounded mb-2" />
				</div>
			</div>
		);
	}

	if (schedule === null || schedule.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center min-h-[40vh] text-center p-6">
				<Calendar className="w-16 h-16 text-muted-foreground mb-4 opacity-20" />
				<h2 className="text-xl font-semibold">Aucun planning trouvé</h2>
				<p className="text-muted-foreground">
					Le planning n'a pas encore été publié pour cette compétition.
				</p>
			</div>
		);
	}

	const competition = schedule[0]?.competition;

	return (
		<div className="max-w-5xl mx-auto pb-12 px-4 sm:px-0">
			{/* Header Section */}
			<motion.div
				initial={{ opacity: 0, y: -20 }}
				animate={{ opacity: 1, y: 0 }}
				className="text-center mb-10 space-y-4"
			>
				<h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
					{competition?.name || "Planning de la compétition"}
				</h1>

				<div className="flex flex-wrap justify-center gap-4 text-sm font-medium text-muted-foreground">
					<div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-full">
						<MapPin className="w-4 h-4 text-primary" />
						{competition?.location || "Emplacement inconnu"}
					</div>
					<div className="flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-full">
						<Calendar className="w-4 h-4 text-primary" />
						{competition?.startDate
							? new Date(competition.startDate).toLocaleDateString("fr-CH")
							: "?"}
						{" au "}
						{competition?.endDate
							? new Date(competition.endDate).toLocaleDateString("fr-CH")
							: "?"}
					</div>
				</div>
			</motion.div>

			<div className="space-y-12">
				{schedule.map((turnus: TurnusData, index: number) => (
					<motion.section
						key={turnus._id}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: index * 0.1 }}
						className="space-y-6"
					>
						<div className="flex items-center gap-4">
							<div className="h-px flex-1 bg-border" />
							<Badge
								variant="outline"
								className="text-lg py-1 px-4 font-bold bg-background shadow-sm border-primary/20"
							>
								Tournus –{" "}
								{new Date(turnus.date).toLocaleDateString("fr-CH", {
									weekday: "long",
									day: "numeric",
									month: "long",
								})}
							</Badge>
							<div className="h-px flex-1 bg-border" />
						</div>

						<div className="flex flex-col md:flex-row gap-4 items-start">
							{/* Split groups into two columns for desktop to avoid row height issues */}
							{[0, 1].map((columnIndex) => (
								<div key={columnIndex} className="flex-1 space-y-4 w-full">
									{turnus.groups
										.filter((_: GroupData, i: number) => i % 2 === columnIndex)
										.map((group: GroupData) => {
											const gymnasts = group.gymnastsId
												.map((id: string) =>
													turnus.gymnasts.find(
														(g: GymnastData) => g._id === id,
													),
												)
												.filter((g): g is GymnastData => g !== undefined);

											const isExpanded = expandedGroups[group._id] || false;

											return (
												<Card
													key={group._id}
													className="overflow-hidden hover:shadow-md transition-shadow border-slate-200 dark:border-slate-800 w-full"
												>
													<CardHeader
														className="bg-muted/30 pb-3 border-b cursor-pointer select-none"
														onClick={() => toggleGroup(group._id)}
													>
														<div className="flex justify-between items-center">
															<div className="flex items-center gap-2">
																<div className="p-2 rounded-lg bg-primary/10 text-primary">
																	<LayoutGrid className="w-4 h-4" />
																</div>
																<CardTitle className="text-lg">
																	{group.apparatusCurrent}
																</CardTitle>
															</div>
															<div className="flex items-center gap-4">
																<div className="flex items-center gap-1.5 text-sm font-bold text-primary">
																	<Clock className="w-4 h-4" />
																	{new Date(
																		turnus.startTime,
																	).toLocaleTimeString("fr-CH", {
																		hour: "2-digit",
																		minute: "2-digit",
																	})}
																</div>
																<ChevronDown
																	className={cn(
																		"w-5 h-5 text-muted-foreground transition-transform duration-200",
																		isExpanded && "rotate-180",
																	)}
																/>
															</div>
														</div>
													</CardHeader>
													<AnimatePresence>
														{isExpanded && (
															<motion.div
																initial={{ height: 0, opacity: 0 }}
																animate={{ height: "auto", opacity: 1 }}
																exit={{ height: 0, opacity: 0 }}
																transition={{ duration: 0.2 }}
															>
																<CardContent className="pt-4 px-4 pb-4">
																	<div className="space-y-3">
																		{gymnasts.map((g: GymnastData) => {
																			const club = turnus.societies.find(
																				(s: { _id: string }) =>
																					s._id === g.clubId,
																			);
																			return (
																				<div
																					key={g._id}
																					className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
																				>
																					<div className="mt-0.5">
																						<User className="w-4 h-4 text-muted-foreground" />
																					</div>
																					<div className="flex-1 min-w-0">
																						<p className="text-sm font-bold truncate">
																							{g.firstName} {g.lastName}
																						</p>
																						<div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
																							<span className="text-xs text-muted-foreground flex items-center gap-1">
																								<Badge
																									variant="secondary"
																									className="text-[10px] px-1.5 py-0 leading-none h-4"
																								>
																									{g.category || "?"}
																								</Badge>
																							</span>
																							<span className="text-xs text-muted-foreground flex items-center gap-1 uppercase tracking-wider">
																								{" "}
																								{club ? club.name : "?"}
																							</span>
																						</div>
																					</div>
																					<div className="text-[10px] font-medium text-muted-foreground opacity-50">
																						{g.birthYear}
																					</div>
																				</div>
																			);
																		})}
																	</div>
																</CardContent>
															</motion.div>
														)}
													</AnimatePresence>
												</Card>
											);
										})}
								</div>
							))}
						</div>
					</motion.section>
				))}
			</div>
		</div>
	);
}
