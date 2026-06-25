"use client";

import usePresence from "@convex-dev/presence/react";
import { useMutation, useQuery } from "convex/react";
import {
	Check,
	FileDown,
	Loader2,
	RotateCw,
	Save,
	Send,
	ShieldAlert,
	Trophy,
	User,
	Wifi,
	WifiOff,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";

import { ContextualRulesInfo } from "~/components/ContextualRulesInfo";
import { JudgeHelpPanel } from "~/components/JudgeHelpPanel";
import { db } from "~/lib/db";
import { exportOfflineScoresToPDF } from "~/lib/pdfExport";
import { checkTolerance } from "~/lib/score";
import { cn } from "~/lib/utils";

type ActiveGymnast = {
	id: Id<"gymnast">;
	name: string;
	category: string;
};

function JudgePresence({
	comp_id,
	userId,
}: { comp_id: Id<"competition">; userId: string }) {
	usePresence(api.presence, comp_id, userId);
	return null;
}

export default function ScoringPageClient({
	comp_id,
}: { comp_id: Id<"competition"> }) {
	const [activeGymnast, setActiveGymnast] = useState<ActiveGymnast | null>(
		null,
	);
	const [scoreInput1, setScoreInput1] = useState<string>("");
	const [scoreInput2, setScoreInput2] = useState<string>("");
	const [averageScore, setAverageScore] = useState<string>("0.00");
	const [currentTime, setCurrentTime] = useState(Date.now());

	const { data: session } = useSession();

	// Update current time periodically for automatic start/end
	useEffect(() => {
		const interval = setInterval(() => {
			setCurrentTime(Date.now());
		}, 10000); // Update every 10 seconds
		return () => clearInterval(interval);
	}, []);

	const assignedPanels = useQuery(
		api.judge.getAssignedPanelsForJudge,
		session?.user?.id
			? {
					judgeId: session.user.id as Id<"users">,
					competitionId: comp_id,
				}
			: "skip",
	);

	const [selectedAssignmentIndex, setSelectedAssignmentIndex] =
		useState<number>(0);

	// Automatically select the active assignment on load if not set
	// Or when the active turnus changes (e.g. current one ends, next one starts)
	useEffect(() => {
		if (assignedPanels && assignedPanels.length > 0) {
			const activeIndex = assignedPanels.findIndex((a) => a.isActive);
			if (activeIndex !== -1) {
				setSelectedAssignmentIndex(activeIndex);
			}
		}
	}, [assignedPanels]);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: comp_id,
	});

	const currentAssignment = assignedPanels?.[selectedAssignmentIndex];
	const turnus = currentAssignment?.turnus;
	const judgePanel = currentAssignment?.panel;

	const turnusId = turnus?._id;
	const gymnastsData = useQuery(
		api.turnus.getGymnastsForTurnus,
		turnusId && judgePanel
			? { turnusId, apparatus: judgePanel.apparatus }
			: "skip",
	);

	const scoresForPanel = useQuery(
		api.scores.getScoresForPanel,
		judgePanel?._id ? { judgesPanelId: judgePanel._id } : "skip",
	);

	const [showFinishedPage, setShowFinishedPage] = useState(false);
	const [
		hasManuallyDismissedFinishedPage,
		setHasManuallyDismissedFinishedPage,
	] = useState(false);

	const allGymnastsScored =
		turnus?.isFinished ||
		(gymnastsData &&
			gymnastsData.length > 0 &&
			scoresForPanel &&
			gymnastsData.every((g: Doc<"gymnast">) =>
				scoresForPanel.some((s) => s.gymnastId === g._id),
			));

	// Automatically show finished page when all are scored
	useEffect(() => {
		if (allGymnastsScored && !hasManuallyDismissedFinishedPage) {
			setShowFinishedPage(true);
		} else if (!allGymnastsScored) {
			setShowFinishedPage(false);
			setHasManuallyDismissedFinishedPage(false);
		}
	}, [allGymnastsScored, hasManuallyDismissedFinishedPage]);

	const judgesPanelId = judgePanel;
	const gymnastId = activeGymnast?.id;

	const getScore = useQuery(
		api.scores.getScoreForGymnastAndPanel,
		gymnastId && judgesPanelId
			? {
					gymnastId: gymnastId as Id<"gymnast">,
					judgesPanelId: judgePanel._id,
				}
			: "skip",
	);

	const upsertScore = useMutation(api.scores.upsertGymnastScore);

	const activeGymnastRef = useRef<HTMLButtonElement | null>(null);
	const lastRotationIndex = useRef<number | undefined>(undefined);
	const lastGymnastIds = useRef<string>("");

	// Track gymnasts list as string for change detection
	const gymnastIdsString = JSON.stringify(
		gymnastsData?.map((g) => g._id) || [],
	);

	// Auto-scroll when active gymnast changes
	useEffect(() => {
		if (activeGymnast?.id && activeGymnastRef.current) {
			activeGymnastRef.current.scrollIntoView({
				behavior: "smooth",
				block: "center",
			});
		}
	}, [activeGymnast?.id]);

	// Effect to set or reset active gymnast when gymnasts data or rotation changes
	useEffect(() => {
		// Wait for data to load
		if (gymnastsData === undefined) return;

		// If no gymnasts, reset active gymnast (end of turnus)
		if (gymnastsData.length === 0) {
			if (activeGymnast !== null) {
				setActiveGymnast(null);
			}
			lastGymnastIds.current = gymnastIdsString;
			return;
		}

		// Check if rotation has changed
		const rotationChanged =
			lastRotationIndex.current !== undefined &&
			turnus?.rotationIndex !== lastRotationIndex.current;

		// Check if data changed significantly (gymnasts IDs)
		const dataChanged = gymnastIdsString !== lastGymnastIds.current;

		// Check if current gymnast still belongs to the new list
		const currentStillExists = gymnastsData.some(
			(g: { _id: Id<"gymnast"> }) => g._id === activeGymnast?.id,
		);

		// Reset to first gymnast if:
		// 1. Rotation index changed (explicit rotation)
		// 2. Data changed AND we didn't have an active gymnast (initial load or new list)
		// 3. Data changed AND current gymnast is no longer there (implicit rotation/group change)
		if (
			rotationChanged ||
			(dataChanged && (!activeGymnast || !currentStillExists))
		) {
			const first = gymnastsData[0];
			if (first) {
				setActiveGymnast({
					id: first._id,
					name: `${first.firstName} ${first.lastName}`,
					category: first.categoryName,
				});
			}
		}

		// Update our tracking refs
		lastRotationIndex.current = turnus?.rotationIndex;
		lastGymnastIds.current = gymnastIdsString;
	}, [gymnastsData, turnus?.rotationIndex, activeGymnast, gymnastIdsString]);

	const [scoreInput3, setScoreInput3] = useState("");
	const [scoreInput4, setScoreInput4] = useState("");

	const isST = judgePanel?.apparatus === "ST";
	const isAverageVault =
		isST &&
		(activeGymnast?.category?.includes("6") ||
			activeGymnast?.category?.includes("7"));

	// Load scores for the active gymnast
	useEffect(() => {
		if (getScore) {
			if (isAverageVault) {
				setScoreInput1(getScore.score1 > 0 ? String(getScore.score1) : "");
				setScoreInput2(getScore.score1 > 0 ? String(getScore.score1) : "");
				setScoreInput3(getScore.score2 > 0 ? String(getScore.score2) : "");
				setScoreInput4(getScore.score2 > 0 ? String(getScore.score2) : "");
			} else {
				setScoreInput1(getScore.score1 > 0 ? String(getScore.score1) : "");
				setScoreInput2(getScore.score2 > 0 ? String(getScore.score2) : "");
				setScoreInput3("");
				setScoreInput4("");
			}
		} else {
			// Reset if no score found for this gymnast/panel or if loading/null
			setScoreInput1("");
			setScoreInput2("");
			setScoreInput3("");
			setScoreInput4("");
		}
	}, [getScore, isAverageVault]);

	const s1 = Number.parseFloat(scoreInput1);
	const s2 = Number.parseFloat(scoreInput2);
	const s3 = Number.parseFloat(scoreInput3);
	const s4 = Number.parseFloat(scoreInput4);

	const isToleranceOk = (() => {
		if (Number.isNaN(s1)) return false;

		if (isAverageVault) {
			return (
				!Number.isNaN(s2) &&
				checkTolerance(s1, s2) &&
				(!Number.isNaN(s3) || !Number.isNaN(s4)
					? !Number.isNaN(s3) && !Number.isNaN(s4) && checkTolerance(s3, s4)
					: true)
			);
		}

		if (isST && !isAverageVault) {
			// C1-5: Note Juge 1 & Note Juge 2 pour le meilleur saut
			return !Number.isNaN(s2) && checkTolerance(s1, s2);
		}

		return !Number.isNaN(s2) && checkTolerance(s1, s2);
	})();

	useEffect(() => {
		const validS1 = !Number.isNaN(s1) ? s1 : 0;
		const validS2 = !Number.isNaN(s2) ? s2 : 0;
		const validS3 = !Number.isNaN(s3) ? s3 : 0;
		const validS4 = !Number.isNaN(s4) ? s4 : 0;

		let avg = 0;
		if (isAverageVault) {
			if (
				!Number.isNaN(s1) &&
				!Number.isNaN(s2) &&
				!Number.isNaN(s3) &&
				!Number.isNaN(s4)
			) {
				const moy1 = (validS1 + validS2) / 2;
				const moy2 = (validS3 + validS4) / 2;
				avg = (moy1 + moy2) / 2;
				setAverageScore(avg > 0 ? avg.toFixed(2) : "0.00");
			} else {
				setAverageScore("0.00");
			}
		} else {
			if (!Number.isNaN(s1) && !Number.isNaN(s2)) {
				avg = (validS1 + validS2) / 2;
				setAverageScore(avg > 0 ? avg.toFixed(2) : "0.00");
			} else {
				setAverageScore("0.00");
			}
		}
	}, [s1, s2, s3, s4, isAverageVault]);

	const [isOnline, setIsOnline] = useState(navigator.onLine);
	const [hasUnsyncedScores, setHasUnsyncedScores] = useState(false);

	// Track unsynced scores
	useEffect(() => {
		const checkUnsynced = async () => {
			const unsynced = await db.scores.filter((score) => !score.synced).count();
			setHasUnsyncedScores(unsynced > 0);
		};

		const interval = setInterval(checkUnsynced, 3000);
		checkUnsynced();

		return () => clearInterval(interval);
	}, []);

	const handleExportOffline = async () => {
		const unsynced = await db.scores.filter((score) => !score.synced).toArray();

		if (unsynced.length === 0) {
			toast.info("Aucune note non-synchronisée à exporter.");
			return;
		}

		exportOfflineScoresToPDF(
			unsynced,
			competition?.name || "Compétition",
			session?.user?.name || "Juge",
			judgePanel?.apparatus || "Engin",
		);
		toast.success("Fichier PDF généré avec succès.");
	};

	useEffect(() => {
		const goOnline = () => setIsOnline(true);
		const goOffline = () => setIsOnline(false);

		window.addEventListener("online", goOnline);
		window.addEventListener("offline", goOffline);

		return () => {
			window.removeEventListener("online", goOnline);
			window.removeEventListener("offline", goOffline);
		};
	}, []);

	// Save score function with offline support
	useEffect(() => {
		const syncOfflineScores = async () => {
			if (!isOnline) {
				return;
			}

			const unsynced = await db.scores
				.filter((score) => !score.synced)
				.toArray();
			if (unsynced.length === 0) {
				return;
			}

			for (const score of unsynced) {
				if (score.id === undefined) continue;
				try {
					await upsertScore({
						gymnastId: score.gymnastId as Id<"gymnast">,
						judgesPanelId: score.judgesPanelId as Id<"judgePanel">,
						score1: score.score1,
						score2: score.score2,
					});
					await db.scores.update(score.id, { synced: true });
				} catch (error) {
					// If an error occurs, it means the connection has likely dropped again
					console.warn(
						"Échec de la synchronisation. La connexion a probablement été perdue à nouveau.",
					);
					break; // Stop the loop if we hit an error
				}
			}
		};

		syncOfflineScores();
	}, [isOnline, upsertScore]);

	const handleSaveScore = async (saving: boolean) => {
		if (!activeGymnast || !judgesPanelId) return false;

		let finalS1 = 0;
		let finalS2 = 0;

		if (isAverageVault) {
			const validS1 = !Number.isNaN(s1) ? s1 : 0;
			const validS2 = !Number.isNaN(s2) ? s2 : 0;
			const validS3 = !Number.isNaN(s3) ? s3 : 0;
			const validS4 = !Number.isNaN(s4) ? s4 : 0;
			finalS1 = Number.parseFloat(((validS1 + validS2) / 2).toFixed(2));
			finalS2 = Number.parseFloat(((validS3 + validS4) / 2).toFixed(2));
		} else {
			finalS1 = s1;
			finalS2 = Number.isNaN(s2) ? 0 : s2;
		}

		if (!isToleranceOk) {
			toast("Score invalide ou tolérance non respectée.");
			return false;
		}

		// Local save
		await db.scores.put({
			gymnastId: activeGymnast.id,
			gymnastName: activeGymnast.name,
			categoryName: activeGymnast.category,
			judgesPanelId: judgesPanelId._id,
			apparatus: judgesPanelId.apparatus,
			score1: finalS1,
			score2: finalS2,
			synced: false,
		});

		if (isOnline) {
			try {
				// Try to sync with convex immediately if online
				await upsertScore({
					gymnastId: activeGymnast.id,
					judgesPanelId: judgesPanelId._id,
					score1: finalS1,
					score2: finalS2,
				});

				// Mark the score as synced in the local DB
				await db.scores
					.where({
						gymnastId: activeGymnast.id,
						judgesPanelId: judgesPanelId._id,
						score1: finalS1,
						score2: finalS2,
					})
					.modify({ synced: true });
			} catch (error) {
				console.warn(
					"Échec de la synchronisation immédiate. Le score sera synchronisé plus tard.",
				);
			}
		}

		return true;
	};

	const handleValidateAndNext = async () => {
		const savedLocally = await handleSaveScore(true);

		// If the local save succeeded, move to the next gymnast
		if (savedLocally) {
			if (gymnastsData && activeGymnast) {
				const currentIndex = gymnastsData.findIndex(
					(g: { _id: Id<"gymnast"> }) => g._id === activeGymnast.id,
				);
				if (currentIndex !== -1 && currentIndex < gymnastsData.length - 1) {
					const nextGymnast = gymnastsData[currentIndex + 1];
					if (nextGymnast) {
						setActiveGymnast({
							id: nextGymnast._id,
							name: `${nextGymnast.firstName} ${nextGymnast.lastName}`,
							category: nextGymnast.categoryName,
						});
					}
				} else {
					toast.info("Fin de la liste des gymnastes.");
					setActiveGymnast(null);
				}
				setScoreInput1("");
				setScoreInput2("");
			}
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && activeGymnast && isToleranceOk) {
			handleValidateAndNext();
		}
	};

	// Refined loading condition
	if (
		assignedPanels === undefined ||
		(turnusId && gymnastsData === undefined)
	) {
		return (
			<div className="flex h-screen items-center justify-center">
				<div className="text-center">
					<RotateCw className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
					<p className="text-xl font-medium text-muted-foreground">
						Chargement de la page de notation...
					</p>
				</div>
			</div>
		);
	}

	const earlyAccessMs = (competition?.earlyAccessMinutes ?? 0) * 60 * 1000;
	const isWaiting =
		turnus &&
		currentTime < turnus.startTime - earlyAccessMs &&
		!competition?.bypassTimeCheck;

	const shouldCloseOnTime = competition?.closeOnTimeEnd ?? true;
	const isTimeFinished =
		turnus &&
		currentTime > turnus.endTime &&
		!competition?.bypassTimeCheck &&
		shouldCloseOnTime;

	const isFinished = showFinishedPage && !competition?.bypassTimeCheck;

	// Show waiting/finished page if no active panel or if turnus is not active yet or if finished
	// The "isFinished" condition is to cover the case where the judge has finished scoring but the time is not yet up,
	// so we show a finished page based on the scoring completion rather than time.

	if (!judgePanel || !turnus || isWaiting || isFinished || isTimeFinished) {
		return (
			<div className="flex h-screen items-center justify-center p-6">
				<Card className="max-w-md w-full border-2 shadow-xl rounded-3xl overflow-hidden">
					<CardHeader className="text-center bg-muted/50 pb-8">
						<div className="flex justify-center mb-4">
							<div className="p-4 rounded-full bg-background shadow-sm">
								{showFinishedPage ? (
									turnus?.isFinished ? (
										<Trophy className="h-12 w-12 text-yellow-500" />
									) : (
										<RotateCw className="h-12 w-12 text-blue-500 animate-spin" />
									)
								) : isWaiting ? (
									<Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
								) : isTimeFinished ? (
									<ShieldAlert className="h-12 w-12 text-orange-500" />
								) : (
									<ShieldAlert className="h-12 w-12 text-destructive" />
								)}
							</div>
						</div>
						<CardTitle className="text-3xl font-bold">
							{showFinishedPage
								? turnus?.isFinished
									? "Travail terminé !"
									: "Attente de la rotation"
								: isWaiting
									? "En attente..."
									: isTimeFinished
										? "Session terminée"
										: "Aucune session"}
						</CardTitle>
					</CardHeader>
					<CardContent className="text-center space-y-6 pt-8">
						<p className="text-muted-foreground text-lg">
							{showFinishedPage
								? turnus?.isFinished
									? "Toutes les notes pour cet engin ont été saisies avec succès. Bravo !"
									: "Vous avez terminé de noter ce groupe. En attente de la rotation d'engin par l'administrateur."
								: isWaiting
									? `Le tournus n'a pas encore commencé. Début prévu à ${new Date(turnus?.startTime ?? 0).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`
									: isTimeFinished
										? "Le temps imparti pour ce tournus est écoulé. La session est maintenant fermée."
										: "Vous n'êtes actuellement affecté à aucun jury actif pour cette compétition."}
						</p>

						{assignedPanels && assignedPanels.length > 1 && (
							<div className="pt-4 border-t">
								<p className="text-sm font-medium mb-3">
									Vérifier vos autres tournus :
								</p>
								<div className="flex flex-wrap justify-center gap-2">
									{assignedPanels.map((assignment, idx) => (
										<Button
											key={assignment.turnus._id}
											variant={
												selectedAssignmentIndex === idx ? "default" : "outline"
											}
											size="sm"
											onClick={() => setSelectedAssignmentIndex(idx)}
											className="rounded-full"
										>
											Tournus {idx + 1}
											{assignment.isActive && (
												<span className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
											)}
										</Button>
									))}
								</div>
							</div>
						)}
					</CardContent>
					<CardFooter className="bg-muted/50 p-6 flex flex-col gap-3">
						{showFinishedPage && (
							<Button
								onClick={() => {
									setShowFinishedPage(false);
									setHasManuallyDismissedFinishedPage(true);
								}}
								variant="outline"
								className="w-full h-12 text-lg rounded-xl"
							>
								<RotateCw className="mr-2 h-5 w-5" /> Réviser les notes
							</Button>
						)}
						<Button
							onClick={() => window.location.reload()}
							className="w-full h-12 text-lg rounded-xl"
						>
							<RotateCw className="mr-2 h-5 w-5" /> Actualiser
						</Button>
					</CardFooter>
				</Card>
			</div>
		);
	}

	const displayApparatus = judgePanel?.apparatus;
	const displayCompetitionName = competition?.name || "Competition Name";

	const currentSession = {
		competition: displayCompetitionName,
		apparatus: displayApparatus,
	};

	return (
		<div className="space-y-8 p-6 md:p-10 min-h-screen">
			{session?.user?.id && (
				<JudgePresence comp_id={comp_id} userId={session.user.id} />
			)}
			{/* Turnus Selector for multiple assignments */}
			{assignedPanels && assignedPanels.length > 1 && (
				<Card className="rounded-2xl shadow-sm border bg-background/50">
					<CardContent className="p-4">
						<div className="flex flex-col md:flex-row items-center gap-4">
							<span className="text-sm font-medium whitespace-nowrap">
								Choisir votre tournus :
							</span>
							<div className="flex flex-wrap gap-2">
								{assignedPanels.map((assignment, idx) => (
									<Button
										key={assignment.turnus._id}
										variant={
											selectedAssignmentIndex === idx ? "default" : "outline"
										}
										size="sm"
										onClick={() => {
											setSelectedAssignmentIndex(idx);
											setActiveGymnast(null);
										}}
										disabled={
											!assignment.isActive && selectedAssignmentIndex !== idx
										}
										className="rounded-full"
									>
										{assignment.panel?.apparatus} - Tournus {idx + 1}
										{assignment.isActive && (
											<span className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
										)}
									</Button>
								))}
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Session Info */}
			<Card className="rounded-2xl shadow-lg border-0 backdrop-blur-sm">
				<CardHeader className="pb-6">
					<div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
						<div>
							<CardTitle className="text-2xl mb-3">
								{currentSession.competition}
							</CardTitle>
							<div className="flex flex-wrap items-center gap-4 text-base text-muted-foreground">
								<span>
									Engin:{" "}
									<strong className="text-primary">
										{currentSession.apparatus}
									</strong>
								</span>
							</div>
						</div>
						<div className="flex items-center space-x-4">
							{!isOnline && hasUnsyncedScores && (
								<Button
									variant="outline"
									size="sm"
									className="bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 rounded-xl"
									onClick={handleExportOffline}
								>
									<FileDown className="w-4 h-4 mr-2" />
									Exporter PDF ({hasUnsyncedScores ? "Notes locales" : ""})
								</Button>
							)}
							<Badge className="bg-green-100 text-green-800 text-base px-4 py-2">
								Session active
							</Badge>
							<JudgeHelpPanel />
							{isOnline ? (
								<Wifi className="w-5 h-5 text-green-500" />
							) : (
								<WifiOff className="w-5 h-5 text-red-500 animate-pulse" />
							)}
						</div>
					</div>
				</CardHeader>
			</Card>

			{/* Contextual Info Bar */}
			{activeGymnast && displayApparatus && (
				<ContextualRulesInfo
					categoryName={activeGymnast.category}
					apparatus={displayApparatus}
				/>
			)}

			<div className="grid lg:grid-cols-5 gap-8">
				{/* Gymnasts List */}
				<Card className="lg:col-span-2 rounded-2xl shadow-lg border-0 backdrop-blur-sm">
					<CardHeader className="pb-4">
						<CardTitle className="text-xl">Ordre de passage</CardTitle>
					</CardHeader>
					<CardContent>
						<ScrollArea className="h-120 w-full rounded-md border p-4">
							<div className="space-y-4">
								{gymnastsData?.map(
									(
										gymnast: Doc<"gymnast"> & { categoryName: string },
										index: number,
									) => (
										<button
											type="button"
											key={gymnast._id}
											ref={
												activeGymnast?.id === gymnast._id
													? activeGymnastRef
													: null
											}
											className={`p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md w-full text-left ${
												activeGymnast?.id === gymnast._id
													? "border-blue-500 bg-accent shadow-md"
													: "border-gray-200 hover:border-gray-300"
											}`}
											onClick={() =>
												setActiveGymnast({
													id: gymnast._id,
													name: `${gymnast.firstName} ${gymnast.lastName}`,
													category: gymnast.categoryName,
												})
											}
										>
											<div className="flex items-center justify-between">
												<div className="flex items-center space-x-4">
													<div className="relative w-12 h-12 bg-ring/50 rounded-full flex items-center justify-center text-accent-foreground font-medium">
														{index + 1}
														{scoresForPanel?.some(
															(s) => s.gymnastId === gymnast._id,
														) && (
															<div className="absolute inset-0 flex items-center justify-center bg-green-500/20 rounded-full">
																<Check className="text-green-600 w-8 h-8" />
															</div>
														)}
													</div>
													<div>
														<p className="font-medium text-base">
															{gymnast.firstName} {gymnast.lastName}
														</p>
													</div>
												</div>
												<Badge variant="outline" className="text-xs">
													{gymnast.categoryName}
												</Badge>
											</div>
										</button>
									),
								)}
							</div>
						</ScrollArea>
					</CardContent>
				</Card>

				{/* Scoring Interface */}
				<Card className="lg:col-span-3 rounded-2xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
					<CardHeader className="pb-4">
						<CardTitle className="flex items-center space-x-3 text-xl">
							<User className="w-6 h-6" />
							<span>
								Notation - {activeGymnast?.name || "Sélectionnez un gymnaste"}
							</span>
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Tabs defaultValue="scoring" className="space-y-6">
							<TabsContent value="scoring" className="space-y-8">
								{isAverageVault ? (
									<div className="space-y-6">
										<div className="grid md:grid-cols-2 gap-6 bg-muted/30 p-4 rounded-xl border border-border/50">
											<div>
												<label
													htmlFor="score1"
													className="text-base font-medium mb-3 block"
												>
													Saut 1 - Juge 1
												</label>
												<Input
													type="number"
													step="0.1"
													id="score1"
													min="0"
													max="10"
													placeholder="0.0"
													value={scoreInput1}
													onChange={(e) => setScoreInput1(e.target.value)}
													onKeyDown={handleKeyDown}
													className="h-14 text-lg text-center rounded-xl bg-background"
													disabled={!activeGymnast}
												/>
											</div>
											<div>
												<label
													htmlFor="score2"
													className="text-base font-medium mb-3 block"
												>
													Saut 1 - Juge 2
												</label>
												<Input
													type="number"
													id="score2"
													step="0.1"
													min="0"
													max="10"
													placeholder="0.0"
													value={scoreInput2}
													onChange={(e) => setScoreInput2(e.target.value)}
													onKeyDown={handleKeyDown}
													className="h-14 text-lg text-center rounded-xl bg-background"
													disabled={!activeGymnast}
												/>
											</div>
										</div>
										<div className="grid md:grid-cols-2 gap-6 bg-muted/30 p-4 rounded-xl border border-border/50">
											<div>
												<label
													htmlFor="score3"
													className="text-base font-medium mb-3 block"
												>
													Saut 2 - Juge 1
												</label>
												<Input
													type="number"
													step="0.1"
													id="score3"
													min="0"
													max="10"
													placeholder="0.0"
													value={scoreInput3}
													onChange={(e) => setScoreInput3(e.target.value)}
													onKeyDown={handleKeyDown}
													className="h-14 text-lg text-center rounded-xl bg-background"
													disabled={!activeGymnast}
												/>
											</div>
											<div>
												<label
													htmlFor="score4"
													className="text-base font-medium mb-3 block"
												>
													Saut 2 - Juge 2
												</label>
												<Input
													type="number"
													id="score4"
													step="0.1"
													min="0"
													max="10"
													placeholder="0.0"
													value={scoreInput4}
													onChange={(e) => setScoreInput4(e.target.value)}
													onKeyDown={handleKeyDown}
													className="h-14 text-lg text-center rounded-xl bg-background"
													disabled={!activeGymnast}
												/>
											</div>
										</div>
									</div>
								) : (
									<div className="grid md:grid-cols-2 gap-6">
										<div>
											<label
												htmlFor="score1"
												className="text-base font-medium mb-3 block"
											>
												Note Juge 1
											</label>
											<Input
												type="number"
												step="0.1"
												id="score1"
												min="0"
												max="10"
												placeholder="0.0"
												value={scoreInput1}
												onChange={(e) => {
													setScoreInput1(e.target.value);
												}}
												onKeyDown={handleKeyDown}
												className="h-14 text-lg text-center rounded-xl"
												disabled={!activeGymnast}
											/>
										</div>
										<div>
											<label
												htmlFor="score2"
												className="text-base font-medium mb-3 block"
											>
												Note Juge 2
											</label>
											<Input
												type="number"
												id="score2"
												step="0.1"
												min="0"
												max="10"
												placeholder="0.0"
												value={scoreInput2}
												onChange={(e) => {
													setScoreInput2(e.target.value);
												}}
												onKeyDown={handleKeyDown}
												className="h-14 text-lg text-center rounded-xl"
												disabled={!activeGymnast}
											/>
										</div>
									</div>
								)}
								{/* Total Score Display (Average) */}
								<Card className="bg-muted border-2 border-primary rounded-2xl">
									<CardContent className="pt-8 pb-8">
										<div className="text-center">
											<p className="text-lg text-muted-foreground mb-3">
												Note Moyenne
											</p>
											<p className="text-5xl font-bold text-primary">
												{averageScore}
											</p>
										</div>
									</CardContent>
								</Card>

								{!isToleranceOk && scoreInput1 !== "" && scoreInput2 !== "" && (
									<Alert variant="destructive" className="rounded-2xl border-2">
										<AlertTitle className="text-lg font-bold">
											Tolérance non respectée
										</AlertTitle>
										<AlertDescription className="text-base space-y-2 mt-2">
											<p>
												L'écart entre les deux notes est trop important pour la
												note la plus haute ({Math.max(s1, s2).toFixed(1)}).
											</p>
											<div className="bg-destructive/10 p-4 rounded-xl space-y-1">
												<p className="font-semibold">Rappel des règles :</p>
												<ul className="list-disc ml-5">
													<li>
														Entre <strong>10.0</strong> et <strong>9.5</strong>{" "}
														: max <strong>0.2</strong> d'écart
													</li>
													<li>
														Entre <strong>9.4</strong> et <strong>8.8</strong> :
														max <strong>0.3</strong> d'écart
													</li>
													<li>
														Moins de <strong>8.8</strong> : max{" "}
														<strong>0.5</strong> d'écart
													</li>
												</ul>
											</div>
										</AlertDescription>
									</Alert>
								)}
							</TabsContent>
						</Tabs>

						{/* Action Buttons */}
						<div className="flex flex-col md:flex-row justify-between items-center mt-8 pt-6 border-t space-y-4 md:space-y-0">
							<div className="flex space-x-3">
								<Button
									variant="outline"
									className="h-12 px-6 text-base rounded-xl"
									disabled={!activeGymnast}
									onClick={() => {
										setScoreInput1("");
										setScoreInput2("");
										setScoreInput3("");
										setScoreInput4("");
									}}
								>
									<RotateCw className="w-5 h-5 mr-2" />
									Réinitialiser
								</Button>
								<Button
									variant="outline"
									className="h-12 px-6 text-base rounded-xl"
									onClick={() => handleSaveScore(true)}
									disabled={!activeGymnast || !isToleranceOk}
								>
									<Save className="w-5 h-5 mr-2" />
									Sauvegarder
								</Button>
							</div>
							<div className="flex items-center space-x-3">
								<Button
									className="h-12 px-8 text-base rounded-xl"
									variant={
										!activeGymnast || !isToleranceOk ? "outline" : "default"
									}
									onClick={handleValidateAndNext}
									disabled={!activeGymnast || !isToleranceOk}
								>
									<Send className="w-5 h-5 mr-2" />
									Valider & Suivant
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
