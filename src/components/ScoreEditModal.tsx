"use client";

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

export function ScoreEditModal({ result, onClose, onSave }: any) {
	const scores = Array.isArray(result?.scores) ? result.scores : [];

	console.log("Scores dans le modal :", result);

	const [editedScores, setEditedScores] = useState(
		scores.map((score: any) => ({
			score1: score.score1,
			score2: score.score2,
		}))
	);

	const handleScoreChange = (index: number, field: "score1" | "score2", value: number) => {
		setEditedScores((prev: { score1: number; score2: number }[]) =>
			prev.map((score, i) =>
				i === index ? { ...score, [field]: value } : score
			)
		);
	};

	return (
		<Dialog open={true} onOpenChange={onClose}>
			<DialogContent className="max-w-md rounded-xl shadow-lg bg-white max-h-[80vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="text-2xl font-bold text-gray-900">
						Modifier les scores
					</DialogTitle>
					<p className="text-sm text-gray-700">
						{result?.gymnast?.firstName} {result?.gymnast?.lastName}
					</p>
				</DialogHeader>

				<div className="space-y-4 mt-4">
                    {scores.map((score: any, idx: number) => (
                        <div key={score._id} className="border-b pb-4 mb-4">
                            <p className="font-semibold mb-2">{score.apparatus}</p>
                            <label htmlFor={`score1-${score._id}`} className="block text-sm font-medium text-gray-800">
                                Score 1
                            </label>
                            <Input
                                type="number"
                                id={`score1-${score._id}`}
                                value={editedScores[idx].score1}
                                step={0.1}
                                onChange={e => handleScoreChange(idx, "score1", Number(e.target.value))}
                                className="mt-1 text-gray-900"
                            />
                            <label htmlFor={`score2-${score._id}`} className="block text-sm font-medium text-gray-800 mt-2">
                                Score 2
                            </label>
                            <Input
                                type="number"
                                id={`score2-${score._id}`}
                                value={editedScores[idx].score2}
                                step={0.1}
                                onChange={e => handleScoreChange(idx, "score2", Number(e.target.value))}
                                className="mt-1 text-gray-900"
                            />
                        </div>
                    ))}
                </div>

				<DialogFooter className="mt-6 flex justify-end space-x-3">
					<Button
						variant="outline"
						onClick={onClose}
						className="rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-100 shadow-sm"
					>
						Annuler
					</Button>
					<Button
						onClick={() => {
							scores.forEach((score: any, idx: number) => {
                                onSave(score._id, editedScores[idx].score1, editedScores[idx].score2);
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
