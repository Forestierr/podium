"use client";

import { useMutation, useQuery } from "convex/react";
import { RotateCcw, Save, Send, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import React from "react";
import { toast } from "sonner";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

import { checkTolerance } from "~/lib/score";

type ActiveGymnast = {
	id: Id<"gymnast">;
	name: string;
};

export default function ScoringPage({
	params,
}: { params: Promise<{ comp_id: string }> }) {
	const { comp_id } = React.use(params);

	const [activeGymnast, setActiveGymnast] = useState<ActiveGymnast | null>(
		null,
	);
	const [scoreInput1, setScoreInput1] = useState<string>("");
	const [scoreInput2, setScoreInput2] = useState<string>("");
	const [averageScore, setAverageScore] = useState<string>("0.00");

	const { data: session, status } = useSession();

	const panelAndTurnusData = useQuery(api.judge.getCurrentPanelForJudge, {
		// biome-ignore lint/style/noNonNullAssertion: <explanation>
		judgeId: session!.user.id as Id<"users">,
		competitionId: comp_id as Id<"competition">,
	});

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: comp_id as Id<"competition">,
	});

	const turnus = panelAndTurnusData?.turnus;
	const judgePanel = panelAndTurnusData?.panelId;

	const turnusId = turnus?._id;
	const gymnastsData = useQuery(
		api.turnus.getGymnastsForTurnus,
		turnusId ? { turnusId } : "skip",
	);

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

	// Effect to set the first active gymnast when gymnastsData loads
	useEffect(() => {
		if (
			Array.isArray(gymnastsData) &&
			gymnastsData.length > 0 &&
			gymnastsData[0] &&
			!activeGymnast
		) {
			setActiveGymnast({
				id: gymnastsData[0]._id,
				name: `${gymnastsData[0].firstName} ${gymnastsData[0].lastName}`,
			});
		}
	}, [gymnastsData, activeGymnast]);

	// Load scores for the active gymnast
	useEffect(() => {
		if (getScore) {
			setScoreInput1(getScore.score1 > 0 ? String(getScore.score1) : "");
			setScoreInput2(getScore.score2 > 0 ? String(getScore.score2) : "");
		} else if (activeGymnast) {
			// Reset if no score found for this gymnast/panel or if gymnast changes
			setScoreInput1("");
			setScoreInput2("");
		}
	}, [getScore, activeGymnast]);

	useEffect(() => {
		const s1 = Number.parseFloat(scoreInput1);
		const s2 = Number.parseFloat(scoreInput2);

		if (!Number.isNaN(s1) && !Number.isNaN(s2)) {
			setAverageScore(((s1 + s2) / 2).toFixed(3)); // Use toFixed(3) for consistency with previous behavior
		} else {
			setAverageScore("0.00");
		}
	}, [scoreInput1, scoreInput2]);

	const handleSaveScore = async (saving: boolean) => {
		if (!activeGymnast || !judgesPanelId) {
			console.error(
				"Missing data to save score (activeGymnast or judgesPanelId).",
			);
			alert("Please select a gymnast and ensure all necessary data is loaded.");
			return false; // Indicate failure
		}

		const s1 = Number.parseFloat(scoreInput1);
		const s2 = Number.parseFloat(scoreInput2);

		if (Number.isNaN(s1) || Number.isNaN(s2)) {
			toast("Score invalide. Entrez des nombres s'il vous plaît.");
			return false; // Indicate failure
		}

		if (!checkTolerance(s1, s2)) {
			toast("Tolérance non respectée ou valeur maximale dépassée!");
			return;
		}

		if (saving) {
			try {
				await upsertScore({
					gymnastId: activeGymnast.id,
					judgesPanelId: judgesPanelId._id,
					score1: s1,
					score2: s2,
				});
				return true; // Indicate success
			} catch (error) {
				console.error("Failed to save scores:", error);
				alert("Failed to save scores.");
				return false; // Indicate failure
			}
		}
	};

	const handleValidateAndNext = async () => {
		const saved = await handleSaveScore(true);
		if (!saved) {
			return; // If save failed, don't proceed to next gymnast
		}

		if (gymnastsData && activeGymnast) {
			const currentIndex = gymnastsData.findIndex(
				(g) => g._id === activeGymnast.id,
			);
			if (currentIndex !== -1 && currentIndex < gymnastsData.length - 1) {
				const nextGymnast = gymnastsData[currentIndex + 1];
				if (nextGymnast) {
					setActiveGymnast({
						id: nextGymnast._id,
						name: `${nextGymnast.firstName} ${nextGymnast.lastName}`,
						// club: nextGymnast. || "N/A",
					});
				}
				// Scores for the new active gymnast will be loaded by the useEffect
			} else {
				alert("No more gymnasts in this turnus or end of list reached!");
				setActiveGymnast(null); // Optional: clear active gymnast if no more
			}
			setScoreInput1(""); // Clear inputs for the next gymnast
			setScoreInput2("");
		}
	};

	// Refined loading condition
	if (!panelAndTurnusData || !gymnastsData) {
		return <div>Loading scoring page...</div>;
	}

	const displayApparatus = judgePanel?.apparatus;
	const displayCompetitionName = competition?.name || "Competition Name";

	const currentSession = {
		competition: displayCompetitionName,
		apparatus: displayApparatus,
	};

	return (
		<div className="space-y-8 p-6 md:p-10 bg-gray-50 min-h-screen">
			{/* Session Info */}
			<Card className="rounded-2xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
				<CardHeader className="pb-6">
					<div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
						<div>
							<CardTitle className="text-2xl mb-3">
								{currentSession.competition}
							</CardTitle>
							<div className="flex flex-wrap items-center gap-4 text-base text-muted-foreground">
								<span>
									Appareil:{" "}
									<strong className="text-primary">
										{currentSession.apparatus}
									</strong>
								</span>
							</div>
						</div>
						<Badge className="bg-green-100 text-green-800 text-base px-4 py-2">
							Session active
						</Badge>
					</div>
				</CardHeader>
			</Card>

			<div className="grid lg:grid-cols-5 gap-8">
				{/* Gymnasts List */}
				<Card className="lg:col-span-2 rounded-2xl shadow-lg border-0 bg-white/90 backdrop-blur-sm">
					<CardHeader className="pb-4">
						<CardTitle className="text-xl">Ordre de passage</CardTitle>
					</CardHeader>
					<CardContent>
						<ScrollArea className="h-120 w-full rounded-md border p-4">
							<div className="space-y-4">
								{gymnastsData.map((gymnast, index: number) => (
									<div
										key={gymnast._id}
										className={`p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
											activeGymnast?.id === gymnast._id
												? "border-blue-500 bg-blue-50 shadow-md"
												: "border-gray-200 hover:border-gray-300"
										}`}
									>
										<div className="flex items-center justify-between">
											<div className="flex items-center space-x-4">
												<div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-base font-medium">
													{index + 1}
												</div>
												<div>
													<p className="font-medium text-base">
														{gymnast.firstName} {gymnast.lastName}
													</p>
												</div>
											</div>
										</div>
									</div>
								))}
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
							<TabsList className="grid w-full grid-cols-1 h-14">
								<TabsTrigger value="scoring" className="text-base">
									Notation
								</TabsTrigger>
							</TabsList>

							<TabsContent value="scoring" className="space-y-8">
								<div className="grid md:grid-cols-2 gap-6">
									<div>
										<label
											htmlFor="score1"
											className="text-base font-medium mb-3 block"
										>
											Score Juge 1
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
											className="h-14 text-lg text-center rounded-xl"
											disabled={!activeGymnast} // Both inputs are editable by the current user
										/>
									</div>
									<div>
										<label
											htmlFor="score2"
											className="text-base font-medium mb-3 block"
										>
											Score Juge 2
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
											className="h-14 text-lg text-center rounded-xl"
											disabled={!activeGymnast} // Both inputs are editable by the current user
										/>
									</div>
								</div>
								{/* Total Score Display (Average) */}
								<Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-2xl">
									<CardContent className="pt-8 pb-8">
										<div className="text-center">
											<p className="text-lg text-muted-foreground mb-3">
												Note Moyenne
											</p>
											<p className="text-5xl font-bold text-blue-600">
												{averageScore}
											</p>
										</div>
									</CardContent>
								</Card>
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
									}}
								>
									<RotateCcw className="w-5 h-5 mr-2" />
									Réinitialiser
								</Button>
								<Button
									variant="outline"
									className="h-12 px-6 text-base rounded-xl"
									onClick={() => handleSaveScore(true)}
									disabled={
										!activeGymnast || (scoreInput1 === "" && scoreInput2 === "")
									}
								>
									<Save className="w-5 h-5 mr-2" />
									Sauvegarder
								</Button>
							</div>
							<div className="flex items-center space-x-3">
								<Button
									className="h-12 px-8 text-base rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
									onClick={handleValidateAndNext}
									disabled={
										!activeGymnast || (scoreInput1 === "" && scoreInput2 === "")
									}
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
