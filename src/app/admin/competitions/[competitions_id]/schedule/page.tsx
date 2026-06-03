"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { format } from "date-fns";
import {
	CalendarIcon,
	Check,
	MoreVertical,
	RefreshCw,
	Search,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/components/ui/popover";
import { ScrollArea } from "~/components/ui/scroll-area";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "~/components/ui/table";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { cn } from "~/lib/utils";

type ScheduleData = NonNullable<
	ReturnType<typeof useQuery<typeof api.schedule.schedule>>
>[number];

function convertTimeStringToNumber(date: Date, timeString: string) {
	const [hours, minutes] = timeString.split(":").map(Number);
	if (hours === undefined || minutes === undefined) {
		throw new Error("Bad Time convertion");
	}

	const year = date.getFullYear();
	const month = date.getMonth();
	const day = date.getDate();

	// Create a date in local time with the correct parts
	const combinedDate = new Date(year, month, day, hours, minutes, 0, 0);
	return combinedDate.getTime();
}

function formatMillisToHHMM(millis: number) {
	const date = new Date(millis);
	const hours = date.getHours();
	const minutes = date.getMinutes();

	return `${hours.toString().padStart(2, "0")}:${minutes
		.toString()
		.padStart(2, "0")}`;
}

const APPARATUS_OPTIONS = ["RE", "SOL", "AB", "ST", "BP"];

// Form Schemas
const turnusFormSchema = z.object({
	date: z.date({
		required_error: "Une date est requise.",
	}),
	startTime: z
		.string()
		.regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Heure invalide (HH:MM)"),
	endTime: z
		.string()
		.regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Heure invalide (HH:MM)"),
	side: z.string().min(1, "Côté est requis."),
	judgePanels: z.array(z.string()).min(1, "Au moins un panel est requis"),
});

const judgePanelFormSchema = z.object({
	apparatus: z.string().min(1, "Engin est requis."),
	judgeIds: z.array(z.string()).min(1, "Au moins un juge est requis."),
});

const groupFormSchema = z.object({
	apparatusStart: z.string().min(1, "Engin de début est requis."),
	turnusId: z.string().min(1, "Tournus est requis."),
	gymnastIds: z
		.array(z.string())
		.min(1, "Au moins un gymnaste doit être présent."),
});

export default function Page({
	params,
}: {
	params: Promise<{ competitions_id: string }>;
}) {
	const { competitions_id } = React.use(params);
	const competitionId = competitions_id as Id<"competition">;

	const [isTurnusDialogOpen, setIsTurnusDialogOpen] = useState(false);
	const [editingTurnus, setEditingTurnus] = useState<Doc<"turnus"> | null>(
		null,
	);
	const [isJudgePanelDialogOpen, setIsJudgePanelDialogOpen] = useState(false);
	const [editingJudgePanel, setEditingJudgePanel] =
		useState<Doc<"judgePanel"> | null>(null);
	const [isGroupDialogOpen, setIsGroupDialogOpen] = useState(false);
	const [editingGroup, setEditingGroup] = useState<Doc<"group"> | null>(null);
	const [gymnastSearch, setGymnastSearch] = useState("");

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId,
	});

	const availableGymnasts = useQuery(api.judge.listGymnastsForCompetition, {
		competitionId,
	});

	// Turnus Form
	const turnusList = useQuery(api.schedule.schedule, { competitionId });

	// Group gymnasts by category and filter by search
	const groupedGymnasts = useMemo(() => {
		if (!availableGymnasts) return {};

		const filtered = availableGymnasts.filter((g) => {
			const fullName = `${g.firstName} ${g.lastName}`.toLowerCase();
			return (
				fullName.includes(gymnastSearch.toLowerCase()) ||
				g.club?.toLowerCase().includes(gymnastSearch.toLowerCase()) ||
				g.category?.toLowerCase().includes(gymnastSearch.toLowerCase())
			);
		});

		const grouped: Record<string, typeof availableGymnasts> = {};
		for (const g of filtered) {
			const cat = g.category || "Sans catégorie";
			if (!grouped[cat]) grouped[cat] = [];
			grouped[cat].push(g);
		}
		return grouped;
	}, [availableGymnasts, gymnastSearch]);

	// Get all currently assigned gymnast IDs across all turnuses
	const allAssignedGymnastIds = useMemo(() => {
		if (!turnusList) return new Set<string>();
		const assigned = new Set<string>();
		for (const turnus of turnusList) {
			for (const group of turnus.groups) {
				for (const gid of group.gymnastsId) {
					// If we are editing a group, don't count its own gymnasts as "assigned elsewhere"
					if (editingGroup && group._id === editingGroup._id) continue;
					assigned.add(gid);
				}
			}
		}
		return assigned;
	}, [turnusList, editingGroup]);

	const createTurnus = useMutation(api.turnus.createTurnus);
	const updateTurnus = useMutation(api.turnus.updateTurnus);
	const deleteTurnus = useMutation(api.turnus.deleteTurnus);

	const turnusForm = useForm<z.infer<typeof turnusFormSchema>>({
		resolver: zodResolver(turnusFormSchema),
		defaultValues: {
			date: undefined,
			startTime: "08:00",
			endTime: "09:00",
			side: "",
			judgePanels: [],
		},
	});

	async function onTurnusSubmit(values: z.infer<typeof turnusFormSchema>) {
		if (!competition) return;

		const competitionStartDate = new Date(competition.startDate);
		const competitionEndDate = new Date(competition.endDate);
		const selectedTurnusDate = new Date(values.date);

		// Reset time for comparison
		competitionStartDate.setHours(0, 0, 0, 0);
		competitionEndDate.setHours(0, 0, 0, 0);
		selectedTurnusDate.setHours(0, 0, 0, 0);

		if (selectedTurnusDate < competitionStartDate) {
			turnusForm.setError("date", {
				message:
					"Un tournus ne peut démarrer avant le début de la compétition.",
			});
			return;
		}

		if (selectedTurnusDate > competitionEndDate) {
			turnusForm.setError("date", {
				message:
					"Un tournus ne peut démarrer après le début de la compétition.",
			});
			return;
		}

		const startEpochMillis = convertTimeStringToNumber(
			values.date,
			values.startTime,
		);
		const endEpochMillis = convertTimeStringToNumber(
			values.date,
			values.endTime,
		);

		if (editingTurnus) {
			await updateTurnus({
				id: editingTurnus._id,
				date: format(values.date, "yyyy-MM-dd"),
				startTime: startEpochMillis,
				endTime: endEpochMillis,
				side: values.side,
				judgePanelsId: values.judgePanels as Id<"judgePanel">[],
			});
		} else {
			await createTurnus({
				competitionId: competitionId as Id<"competition">,
				date: format(values.date, "yyyy-MM-dd"),
				startTime: startEpochMillis,
				endTime: endEpochMillis,
				side: values.side,
				judgePanelsId: values.judgePanels as Id<"judgePanel">[],
			});
		}
		turnusForm.reset();
		setEditingTurnus(null);
		setIsTurnusDialogOpen(false);
	}

	const handleEditTurnus = (turnus: Doc<"turnus">) => {
		setEditingTurnus(turnus);
		turnusForm.reset({
			date: new Date(turnus.date),
			startTime: formatMillisToHHMM(turnus.startTime),
			endTime: formatMillisToHHMM(turnus.endTime),
			side: turnus.side,
			judgePanels: turnus.judgePanelsId ?? [],
		});
		setIsTurnusDialogOpen(true);
	};

	// Judge Panel Form
	const judgePanels = useQuery(api.judge.listJudgePanels, { competitionId });
	const availableJudges = useQuery(api.judge.listJudge, { ignoreJudgeIds: [] });

	const createJudgePanel = useMutation(api.judge.createJudgePanel);
	const updateJudgePanel = useMutation(api.judge.updateJudgePanel);
	const deleteJudgePanel = useMutation(api.judge.deleteJudgePanel);

	const judgePanelForm = useForm<z.infer<typeof judgePanelFormSchema>>({
		resolver: zodResolver(judgePanelFormSchema),
		defaultValues: {
			apparatus: "",
			judgeIds: [],
		},
	});

	async function onJudgePanelSubmit(
		values: z.infer<typeof judgePanelFormSchema>,
	) {
		if (editingJudgePanel) {
			await updateJudgePanel({
				id: editingJudgePanel._id,
				judgesId: values.judgeIds as Id<"users">[],
				apparatus: values.apparatus,
			});
		} else {
			await createJudgePanel({
				judgesId: values.judgeIds as Id<"users">[],
				apparatus: values.apparatus,
				competitionId: competitionId,
			});
		}
		judgePanelForm.reset();
		setEditingJudgePanel(null);
		setIsJudgePanelDialogOpen(false);
	}

	const handleEditJudgePanel = (panel: Doc<"judgePanel">) => {
		setEditingJudgePanel(panel);
		judgePanelForm.reset({
			apparatus: panel.apparatus,
			judgeIds: panel.judgesId,
		});
		setIsJudgePanelDialogOpen(true);
	};

	// Group Form
	const createGroup = useMutation(api.group.createGroup);
	const updateGroup = useMutation(api.group.updateGroup);
	const deleteGroup = useMutation(api.group.deleteGroup);
	const rotateTurnus = useMutation(api.turnus.rotateTurnus);

	const groupForm = useForm<z.infer<typeof groupFormSchema>>({
		resolver: zodResolver(groupFormSchema),
		defaultValues: {
			apparatusStart: "",
			turnusId: "",
			gymnastIds: [],
		},
	});

	async function onGroupSubmit(values: z.infer<typeof groupFormSchema>) {
		if (editingGroup) {
			await updateGroup({
				id: editingGroup._id,
				apparatusStart: values.apparatusStart,
				apparatusCurrent: values.apparatusStart, // Set current to start automatically
				turnusId: values.turnusId as Id<"turnus">,
				gymnastsId: values.gymnastIds as Id<"gymnast">[],
			});
		} else {
			await createGroup({
				apparatusStart: values.apparatusStart,
				apparatusCurrent: values.apparatusStart, // Set current to start automatically
				turnusId: values.turnusId as Id<"turnus">,
				gymnastsId: values.gymnastIds as Id<"gymnast">[],
			});
		}
		groupForm.reset();
		setEditingGroup(null);
		setIsGroupDialogOpen(false);
	}

	const handleEditGroup = (group: Doc<"group">) => {
		setEditingGroup(group);
		groupForm.reset({
			apparatusStart: group.apparatusStart,
			turnusId: group.turnusId,
			gymnastIds: group.gymnastsId,
		});
		setIsGroupDialogOpen(true);
	};

	if (!competition) {
		return <div>Chargement des détails de la compétition...</div>;
	}
	const isCompetitionStarted =
		new Date(competition.startDate) < new Date() &&
		!competition.bypassTimeCheck;

	return (
		<div className="container mx-auto py-6">
			<h1 className="text-2xl font-bold mb-4">
				Horaire pour {competition?.name}
			</h1>
			<p className="mb-6 text-sm text-muted-foreground">
				Dates de la compétition: {competition?.startDate} à{" "}
				{competition?.endDate}
			</p>

			{!isCompetitionStarted && (
				<div className="flex flex-col sm:flex-row gap-2">
					<Dialog
						open={isJudgePanelDialogOpen}
						onOpenChange={setIsJudgePanelDialogOpen}
					>
						<DialogTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									setEditingJudgePanel(null);
									judgePanelForm.reset();
								}}
							>
								Créer un panel de juge
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
							<DialogHeader>
								<DialogTitle>
									{editingJudgePanel ? "Editer" : "Créer"} panel de juge
								</DialogTitle>
							</DialogHeader>
							{/* Judge Panel Form */}
							<Form {...judgePanelForm}>
								<form
									onSubmit={judgePanelForm.handleSubmit(onJudgePanelSubmit)}
									className="space-y-4"
								>
									{/* Form Fields... */}
									<FormField
										control={judgePanelForm.control}
										name="apparatus"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Engin</FormLabel>
												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														<SelectTrigger>
															<SelectValue placeholder="Choisir un engin" />
														</SelectTrigger>
													</FormControl>
													<SelectContent>
														{APPARATUS_OPTIONS.map((option) => (
															<SelectItem key={option} value={option}>
																{option}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={judgePanelForm.control}
										name="judgeIds"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Ajouter juges</FormLabel>
												{/* Simplified multi-select... */}
												<Select
													onValueChange={(value) => {
														const currentJudges = new Set(field.value);
														if (currentJudges.has(value)) {
															currentJudges.delete(value);
														} else {
															currentJudges.add(value);
														}
														field.onChange(Array.from(currentJudges));
													}}
													value=""
												>
													<FormControl>
														<SelectTrigger>
															<SelectValue placeholder="Sélectionner les juges" />
														</SelectTrigger>
													</FormControl>
													<SelectContent>
														{availableJudges?.map((judge: Doc<"users">) => (
															<SelectItem key={judge._id} value={judge._id}>
																{judge.name || judge.email}{" "}
																{field.value.includes(judge._id) &&
																	"(Selected)"}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
												<div className="mt-2 text-sm dark:text-foreground">
													Juges sélectionnés:{" "}
													{field.value
														.map(
															(id) =>
																availableJudges?.find(
																	(j: Doc<"users">) => j._id === id,
																)?.name || id,
														)
														.join(", ")}
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
									<Button type="submit">Valider</Button>
								</form>
							</Form>
						</DialogContent>
					</Dialog>
					<Dialog open={isGroupDialogOpen} onOpenChange={setIsGroupDialogOpen}>
						<DialogTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									setEditingGroup(null);
									groupForm.reset();
								}}
							>
								Créer un nouveau goupe
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
							<DialogHeader>
								<DialogTitle>
									{editingGroup ? "Editer" : "Créer"} groupe
								</DialogTitle>
							</DialogHeader>
							{/* Group Form */}
							<Form {...groupForm}>
								<form
									onSubmit={groupForm.handleSubmit(onGroupSubmit)}
									className="space-y-6 pt-2"
								>
									<FormField
										control={groupForm.control}
										name="apparatusStart"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Engin de départ</FormLabel>
												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														<SelectTrigger>
															<SelectValue placeholder="Choisir un engin" />
														</SelectTrigger>
													</FormControl>
													<SelectContent>
														{APPARATUS_OPTIONS.map((option) => (
															<SelectItem key={option} value={option}>
																{option}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={groupForm.control}
										name="turnusId"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Sélectionner un tournus</FormLabel>
												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														<SelectTrigger>
															<SelectValue placeholder="Sélectionner un tournus" />
														</SelectTrigger>
													</FormControl>
													<SelectContent>
														{turnusList?.map((turnus: Doc<"turnus">) => (
															<SelectItem key={turnus._id} value={turnus._id}>
																{turnus.date}{" "}
																{formatMillisToHHMM(turnus.startTime)} -{" "}
																{formatMillisToHHMM(turnus.endTime)} (
																{turnus.side})
															</SelectItem>
														))}
													</SelectContent>
												</Select>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={groupForm.control}
										name="gymnastIds"
										render={({ field }) => (
											<FormItem className="flex flex-col">
												<FormLabel className="mb-2">
													Assigner gymnastes
												</FormLabel>
												<div className="relative mb-2">
													<Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
													<Input
														placeholder="Rechercher un gymnaste, club ou catégorie..."
														className="pl-8"
														value={gymnastSearch}
														onChange={(e) => setGymnastSearch(e.target.value)}
													/>
												</div>
												<div className="h-[300px] w-full rounded-md border overflow-hidden">
													<ScrollArea className="h-full w-full p-4">
														{Object.keys(groupedGymnasts).length === 0 ? (
															<p className="text-sm text-muted-foreground text-center py-4">
																Aucun gymnaste trouvé.
															</p>
														) : (
															Object.entries(groupedGymnasts).map(
																([category, gymnasts]) => (
																	<div
																		key={category}
																		className="mb-6 last:mb-0"
																	>
																		<div className="flex items-center justify-between mb-2 sticky top-0 bg-background/95 backdrop-blur-sm z-10 py-1">
																			<h3 className="text-sm font-bold text-primary">
																				{category}
																			</h3>
																			<Button
																				type="button"
																				variant="ghost"
																				size="sm"
																				className="h-7 text-[10px] px-2"
																				onClick={() => {
																					const currentIds = [...field.value];
																					const categoryIds = gymnasts.map(
																						(g) => g._id,
																					);
																					const allSelected = categoryIds.every(
																						(id) => currentIds.includes(id),
																					);

																					let nextIds: string[];
																					if (allSelected) {
																						nextIds = currentIds.filter(
																							(id) =>
																								!categoryIds.includes(
																									id as Id<"gymnast">,
																								),
																						);
																					} else {
																						const newToAdds =
																							categoryIds.filter(
																								(id) =>
																									!currentIds.includes(id),
																							);
																						nextIds = [
																							...currentIds,
																							...newToAdds,
																						];
																					}
																					field.onChange(nextIds);
																				}}
																			>
																				{gymnasts.every((g) =>
																					field.value.includes(g._id),
																				)
																					? "Tout désélectionner"
																					: "Tout sélectionner"}
																			</Button>
																		</div>
																		<div className="grid grid-cols-1 gap-1">
																			{gymnasts.map((gymnast) => {
																				const isAssignedElsewhere =
																					allAssignedGymnastIds.has(
																						gymnast._id,
																					);
																				const isSelected = field.value.includes(
																					gymnast._id,
																				);

																				return (
																					<div
																						key={gymnast._id}
																						className={cn(
																							"flex items-center space-x-3 p-2 rounded-lg transition-colors",
																							isSelected && "bg-primary/5",
																						)}
																					>
																						<Checkbox
																							id={`gymnast-${gymnast._id}`}
																							checked={isSelected}
																							onCheckedChange={(checked) => {
																								if (checked) {
																									field.onChange([
																										...field.value,
																										gymnast._id,
																									]);
																								} else {
																									field.onChange(
																										field.value.filter(
																											(id: string) =>
																												id !== gymnast._id,
																										),
																									);
																								}
																							}}
																						/>
																						<label
																							htmlFor={`gymnast-${gymnast._id}`}
																							className="flex-1 min-w-0 flex items-center justify-between cursor-pointer"
																						>
																							<div className="flex-1 min-w-0">
																								<p
																									className={cn(
																										"text-sm font-medium leading-none",
																										isAssignedElsewhere &&
																											"text-muted-foreground",
																									)}
																								>
																									{gymnast.firstName}{" "}
																									{gymnast.lastName}
																								</p>
																								<p className="text-[10px] text-muted-foreground mt-1 truncate">
																									{gymnast.club}
																								</p>
																							</div>
																							{isAssignedElsewhere && (
																								<Badge
																									variant="outline"
																									className="text-[8px] px-1 h-4 border-amber-200 bg-amber-50 text-amber-700 ml-2 shrink-0"
																								>
																									Déjà assigné
																								</Badge>
																							)}
																						</label>
																					</div>
																				);
																			})}
																		</div>
																	</div>
																),
															)
														)}
													</ScrollArea>
												</div>
												<div className="mt-2 p-2 bg-muted/30 rounded text-xs flex justify-between items-center">
													<span className="font-medium">
														{field.value.length} gymnaste(s) sélectionné(s)
													</span>
													{field.value.length > 0 && (
														<Button
															type="button"
															variant="ghost"
															size="sm"
															className="h-6 text-[10px] text-destructive hover:text-destructive hover:bg-destructive/10"
															onClick={() => field.onChange([])}
														>
															Vider la sélection
														</Button>
													)}
												</div>
												<FormMessage />
											</FormItem>
										)}
									/>
									<Button type="submit" className="w-full h-12 text-lg">
										Valider
									</Button>
								</form>
							</Form>
						</DialogContent>
					</Dialog>

					<Dialog
						open={isTurnusDialogOpen}
						onOpenChange={setIsTurnusDialogOpen}
					>
						<DialogTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									setEditingTurnus(null);
									turnusForm.reset();
								}}
							>
								Créer un tournus
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-[500px] max-h-[90vh] p-0 flex flex-col">
							<DialogHeader className="p-6 pb-0">
								<DialogTitle>
									{editingTurnus ? "Editer" : "Créer"} tournus
								</DialogTitle>
							</DialogHeader>
							{/* Turnus Form */}
							<Form {...turnusForm}>
								<form
									onSubmit={turnusForm.handleSubmit(onTurnusSubmit)}
									className="flex flex-col flex-1 overflow-hidden"
								>
									<ScrollArea className="flex-1 px-6">
										<div className="space-y-4 py-4">
											<FormField
												control={turnusForm.control}
												name="date"
												render={({ field }) => (
													<FormItem>
														<FormLabel>Date</FormLabel>
														<FormControl>
															<Input
																type="date"
																className="text-foreground dark:text-foreground rounded-xl border-gray-300"
																value={
																	field.value
																		? format(field.value, "yyyy-MM-dd")
																		: ""
																}
																onChange={(e) =>
																	field.onChange(new Date(e.target.value))
																}
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
												<FormField
													control={turnusForm.control}
													name="startTime"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Heure de début (HH:MM)</FormLabel>
															<FormControl>
																<Input type="time" lang="fr" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
												<FormField
													control={turnusForm.control}
													name="endTime"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Heure de fin (HH:MM)</FormLabel>
															<FormControl>
																<Input type="time" lang="fr" {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
												<FormField
													control={turnusForm.control}
													name="side"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Côté</FormLabel>
															<FormControl>
																<Input {...field} />
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</div>
											<FormField
												control={turnusForm.control}
												name="judgePanels"
												render={({ field }) => (
													<FormItem>
														<FormLabel>Assigner panels de juges</FormLabel>
														<Select
															onValueChange={(value) => {
																const currentPanels = new Set(field.value);
																if (currentPanels.has(value)) {
																	currentPanels.delete(value);
																} else {
																	currentPanels.add(value);
																}
																field.onChange(Array.from(currentPanels));
															}}
															value=""
														>
															<FormControl>
																<SelectTrigger>
																	<SelectValue placeholder="Sélectionner les panels" />
																</SelectTrigger>
															</FormControl>
															<SelectContent>
																{judgePanels?.map(
																	(panel: Doc<"judgePanel">) => (
																		<SelectItem
																			key={panel._id}
																			value={panel._id}
																		>
																			{panel.apparatus} –{" "}
																			{panel.judgesId
																				.map(
																					(id: string) =>
																						availableJudges?.find(
																							(j: Doc<"users">) => j._id === id,
																						)?.name || "Unknown Judge",
																				)
																				.join(", ")}
																		</SelectItem>
																	),
																)}
															</SelectContent>
														</Select>
														<div className="mt-2 text-sm text-foreground dark:text-foreground">
															Panels sélectionnés:{" "}
															{field.value
																.map(
																	(id: string) =>
																		judgePanels?.find(
																			(p: Doc<"judgePanel">) => p._id === id,
																		)?.apparatus || id,
																)
																.join(", ")}
														</div>
														<FormMessage />
													</FormItem>
												)}
											/>
										</div>
									</ScrollArea>
									<div className="p-6 border-t mt-auto">
										<Button type="submit" className="w-full">
											Valider
										</Button>
									</div>
								</form>
							</Form>
						</DialogContent>
					</Dialog>
				</div>
			)}

			{/* Manage Judge Panels Section */}
			<section className="my-8 p-6 border rounded-lg shadow-sm">
				<h2 className="text-2xl font-semibold mb-4">
					Gestion des panels de juge
				</h2>
				{judgePanels && judgePanels.length > 0 ? (
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Engin</TableHead>
									<TableHead>Juges assignés</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{judgePanels.map((panel: Doc<"judgePanel">) => (
									<TableRow key={panel._id}>
										<TableCell>{panel.apparatus}</TableCell>
										<TableCell>
											{panel.judgesId
												.map(
													(id: string) =>
														availableJudges?.find(
															(j: Doc<"users">) => j._id === id,
														)?.name || "Unknown Judge",
												)
												.join(", ")}
										</TableCell>
										<TableCell>
											{!isCompetitionStarted && (
												<div className="flex flex-col gap-2">
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleEditJudgePanel(panel)}
													>
														Editer
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => deleteJudgePanel({ id: panel._id })}
													>
														Supprimer
													</Button>
												</div>
											)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				) : (
					<p>Aucun panel de juges n'as été créer.</p>
				)}
			</section>

			{/* Display Schedule (Turnus List) */}
			<section className="space-y-8">
				<h2 className="text-2xl font-semibold mb-4">Horaire Actuel</h2>
				{turnusList && turnusList.length > 0 ? (
					<div className="space-y-6">
						{turnusList.map((turnus) => (
							<TurnusCard
								key={turnus._id}
								turnus={turnus}
								judgePanels={judgePanels}
								availableJudges={availableJudges}
								onEdit={handleEditTurnus}
								onDelete={(id) => deleteTurnus({ turnusId: id })}
								isReadOnly={isCompetitionStarted}
								onEditGroup={handleEditGroup}
								onDeleteGroup={(id) => deleteGroup({ id })}
								onRotate={(id) => rotateTurnus({ turnusId: id })}
							/>
						))}
					</div>
				) : (
					<p>Aucun tour n'est encore prévu pour cette compétition.</p>
				)}
			</section>
		</div>
	);
}

function TurnusCard({
	turnus,
	judgePanels,
	availableJudges,
	onEdit,
	onDelete,
	isReadOnly,
	onEditGroup,
	onDeleteGroup,
	onRotate,
}: {
	turnus: ScheduleData;
	judgePanels: Doc<"judgePanel">[] | undefined;
	availableJudges: Doc<"users">[] | undefined;
	onEdit: (t: Doc<"turnus">) => void;
	onDelete: (id: Id<"turnus">) => void;
	isReadOnly: boolean;
	onEditGroup: (g: Doc<"group">) => void;
	onDeleteGroup: (id: Id<"group">) => void;
	onRotate: (id: Id<"turnus">) => void;
}) {
	const [isRotating, setIsRotating] = useState(false);
	const turnusData = useQuery(api.turnus.getTurnusStatus, {
		turnusId: turnus._id,
	});

	const turnusStatus = turnusData?.status;
	const isFinished = turnusData?.isFinished ?? false;

	const totalMissing =
		turnusStatus?.reduce((acc, curr) => acc + curr.missing, 0) ?? 0;
	const isAllScored =
		turnusStatus && turnusStatus.length > 0 && totalMissing === 0;

	const handleRotate = async () => {
		if (isFinished) return;
		if (totalMissing > 0) {
			const confirmRotation = window.confirm(
				`Attention: Il manque encore ${totalMissing} note(s) pour cette rotation. Voulez-vous vraiment passer à la rotation suivante ?`,
			);
			if (!confirmRotation) return;
		}

		setIsRotating(true);
		try {
			await onRotate(turnus._id);
		} finally {
			setIsRotating(false);
		}
	};

	return (
		<Card>
			<CardHeader className="flex flex-row items-center justify-between">
				<div className="flex flex-col">
					<CardTitle>
						Tournus du {turnus.date} ({turnus.side}) -{" "}
						{formatMillisToHHMM(turnus.startTime)} à{" "}
						{formatMillisToHHMM(turnus.endTime)}
					</CardTitle>
					<div className="flex flex-wrap gap-2 mt-2">
						{isFinished ? (
							<Badge className="bg-blue-600 text-white border-blue-700">
								Tournus terminé
							</Badge>
						) : (
							<>
								{turnus.rotationIndex !== undefined && (
									<Badge variant="secondary" className="text-xs">
										Rotation: {turnus.rotationIndex + 1}
									</Badge>
								)}
								{turnusStatus?.map((status) => (
									<Badge
										key={status.apparatus}
										variant={status.missing === 0 ? "secondary" : "outline"}
										className={`text-xs ${status.missing > 0 ? "border-amber-500 text-amber-600" : "bg-green-100 text-green-700 border-green-200"}`}
									>
										{status.apparatus}: {status.scored}/{status.total} notes
									</Badge>
								))}
							</>
						)}
					</div>
				</div>
				<div className="flex items-center gap-2">
					{!isFinished && (
						<Button
							variant={isAllScored ? "default" : "outline"}
							size="sm"
							onClick={handleRotate}
							disabled={isRotating}
							className={
								isAllScored
									? "bg-green-600 hover:bg-green-700 text-white border-green-600"
									: ""
							}
						>
							<RefreshCw
								className={`h-4 w-4 mr-2 ${isRotating ? "animate-spin" : ""}`}
							/>
							Prochaine Rotation
						</Button>
					)}

					{!isReadOnly && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="ghost" size="icon">
									<MoreVertical className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent>
								<DropdownMenuItem onClick={() => onEdit(turnus)}>
									Editer
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onDelete(turnus._id)}
									className="text-red-600"
								>
									Supprimer
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div>
					<h3 className="font-semibold mb-2">Groups & Gymnasts</h3>
					{/* Here you would map over turnus.groups to display them, with edit/delete options */}
					{turnus.groups.length > 0 ? (
						<div className="space-y-2">
							{turnus.groups.map((group) => (
								<div
									key={group._id}
									className="flex items-center justify-between p-2 border rounded-md"
								>
									<div>
										<p className="font-medium">
											{group.apparatusStart} (Début) / {group.apparatusCurrent}{" "}
											(En cours)
										</p>
										<p className="text-sm text-foreground dark:text-foreground">
											{group.gymnastsId.length} gymnastes
										</p>
									</div>
									{!isReadOnly && (
										<div className="flex flex-col gap-1">
											<Button
												variant="ghost"
												size="sm"
												onClick={() => onEditGroup(group)}
											>
												Editer
											</Button>
											<Button
												variant="ghost"
												size="sm"
												className="text-red-600 hover:text-red-700"
												onClick={() => onDeleteGroup(group._id)}
											>
												Supprimer
											</Button>
										</div>
									)}
								</div>
							))}
						</div>
					) : (
						<p className="text-sm text-gray-500">Pas de groupes assignés.</p>
					)}
				</div>
				<div>
					<h3 className="font-semibold mb-2">Panels de juges</h3>
					{turnus.judgePanelsId && turnus.judgePanelsId.length > 0 ? (
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Engin</TableHead>
										<TableHead>Juges assignés</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{turnus.judgePanelsId.map((panelId) => {
										const panel = judgePanels?.find((jp) => jp._id === panelId);
										if (!panel) return null;
										return (
											<TableRow key={panel._id}>
												<TableCell>{panel.apparatus}</TableCell>
												<TableCell>
													{panel.judgesId
														.map(
															(id) =>
																availableJudges?.find((j) => j._id === id)
																	?.name || "Unknown Judge",
														)
														.join(", ")}
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</div>
					) : (
						<p className="text-sm text-gray-500">
							Aucun panel de juge assigné.
						</p>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
