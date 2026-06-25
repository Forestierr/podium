"use client";

import { useState } from "react";

import type { Id } from "convex/_generated/dataModel";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";

interface ScoreItem {
	_id: Id<"score">;
	apparatus: string;
	score1: number;
	score2: number;
}

interface ScoreEditModalProps {
	result: {
		firstName: string;
		lastName: string;
		scores: ScoreItem[];
	};
	onClose: () => void;
	onSave: (scoreId: Id<"score">, score1: number, score2: number) => void;
}

export function ScoreEditModal({
	result,
	onClose,
	onSave,
}: ScoreEditModalProps) {
	const scores = Array.isArray(result?.scores) ? result.scores : [];

	const [editedScores, setEditedScores] = useState(
		scores.map((score) => ({
			score1: score.score1,
			score2: score.score2,
		})),
	);

	const handleScoreChange = (
		index: number,
		field: "score1" | "score2",
		value: number,
	) => {
		setEditedScores((prev: { score1: number; score2: number }[]) =>
			prev.map((score, i) =>
				i === index ? { ...score, [field]: value } : score,
			),
		);
	};

	return (
		<Dialog open={true} onOpenChange={onClose}>
			<DialogContent className="max-w-md rounded-xl shadow-lg bg-background dark:bg-background-dark max-h-[80vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="text-2xl font-bold text-foreground dark:text-foreground-dark">
						Modifier les scores
					</DialogTitle>
					<p className="text-sm text-muted-foreground">
						{result.firstName} {result.lastName}
					</p>
				</DialogHeader>

				<div className="space-y-4 mt-4">
					{scores.map((score, idx: number) => (
						<div key={score._id} className="border-b pb-4 mb-4">
							<p className="font-semibold mb-2">{score.apparatus}</p>
							<label
								htmlFor={`score1-${score._id}`}
								className="block text-sm font-medium text-foreground dark:text-foreground-dark"
							>
								{score.apparatus === "ST" ? "Saut 1" : "Score 1"}
							</label>
							<Input
								type="number"
								id={`score1-${score._id}`}
								value={editedScores[idx]?.score1 ?? 0}
								step={0.1}
								onChange={(e) =>
									handleScoreChange(idx, "score1", Number(e.target.value))
								}
								className="mt-1 text-foreground dark:text-foreground-dark"
							/>
							<label
								htmlFor={`score2-${score._id}`}
								className="block text-sm font-medium text-foreground dark:text-foreground-dark mt-2"
							>
								{score.apparatus === "ST" ? "Saut 2" : "Score 2"}
							</label>
							<Input
								type="number"
								id={`score2-${score._id}`}
								value={editedScores[idx]?.score2 ?? 0}
								step={0.1}
								onChange={(e) =>
									handleScoreChange(idx, "score2", Number(e.target.value))
								}
								className="mt-1 text-foreground dark:text-foreground-dark"
							/>
						</div>
					))}
				</div>

				<DialogFooter className="mt-6">
					<Button
						variant="outline"
						onClick={onClose}
						className="rounded-lg border border-gray-300 text-foreground dark:text-foreground-dark shadow-sm"
					>
						Annuler
					</Button>
					<Button
						onClick={() => {
							scores.forEach((score, idx: number) => {
								const edited = editedScores[idx];
								if (edited) {
									onSave(score._id, edited.score1, edited.score2);
								}
							});
							onClose();
						}}
						className="bg-blue-600 hover:bg-blue-700 text-white"
					>
						Enregistrer
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
