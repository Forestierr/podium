"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { ScoreEditModal } from "./ScoreEditModal";

interface GymnastWithScore {
	id: string;
	firstName: string;
	lastName: string;
	scores: Array<{
		_id: Id<"score">;
		apparatus: string;
		score1: number;
		score2: number;
		average: number;
	}>;
}

interface ResultStatusProps {
	result: GymnastWithScore;
	editable: boolean;
}

function ResultStatus({ result, editable }: ResultStatusProps) {
	const [selectedGymnast, setSelectedGymnast] =
		useState<GymnastWithScore | null>(null);

	const updateScoreMutation = useMutation(api.competitions.updateScore);

	const handleSaveScore = async (
		scoreId: Id<"score">,
		score1: number,
		score2: number,
	) => {
		await updateScoreMutation({ scoreId, score1, score2 });
		setSelectedGymnast(null);
	};

	return (
		<div className="flex justify-between items-center bg-accent rounded shadow p-4 mb-4 hover:shadow-lg transition-shadow">
			<div>
				<h3 className="text-lg font-semibold">
					{result?.firstName} {result?.lastName}
				</h3>
				{result.scores.map((score: GymnastWithScore["scores"][number]) => (
					<div key={score._id} className="flex">
						<p>
							{score.apparatus} : {score.score1?.toFixed(2)} &{" "}
							{score.score2?.toFixed(2)} ={" "}
						</p>
						<p className="font-bold ml-1"> {score.average?.toFixed(2)}</p>
					</div>
				))}
			</div>
			{editable && (
				<Button
					variant="outline"
					size="sm"
					onClick={() => setSelectedGymnast(result)}
				>
					Edit
				</Button>
			)}
			{selectedGymnast && (
				<ScoreEditModal
					result={selectedGymnast}
					onClose={() => setSelectedGymnast(null)}
					onSave={handleSaveScore}
				/>
			)}
		</div>
	);
}

export default ResultStatus;
