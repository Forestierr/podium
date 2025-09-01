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

export function ScoreEditModal({ gymnast, onClose, onSave }: any) {
	const [score1, setScore1] = useState(gymnast.score1);
	const [score2, setScore2] = useState(gymnast.score2);

	return (
		<Dialog open={true} onOpenChange={onClose}>
			<DialogContent className="max-w-md rounded-xl shadow-lg bg-white">
				<DialogHeader>
					<DialogTitle className="text-2xl font-bold text-gray-900">
						Modifier les scores
					</DialogTitle>
					<p className="text-sm text-gray-700">
						{gymnast.firstName} {gymnast.lastName} —{" "}
						{gymnast.categories
							.map((cat: { name: string }) => cat.name)
							.join(", ")}
					</p>
				</DialogHeader>

				<div className="space-y-4 mt-4">
					<div>
						<label
							htmlFor="score1"
							className="block text-sm font-medium text-gray-800"
						>
							Score 1
						</label>
						<Input
							type="number"
							id="score1"
							value={score1}
							step={0.1}
							onChange={(e) => setScore1(Number(e.target.value))}
							className="mt-1 text-gray-900"
						/>
					</div>
					<div>
						<label
							htmlFor="score2"
							className="block text-sm font-medium text-gray-800"
						>
							Score 2
						</label>
						<Input
							type="number"
							id="score2"
							value={score2}
							step={0.1}
							onChange={(e) => setScore2(Number(e.target.value))}
							className="mt-1 text-gray-900"
						/>
					</div>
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
						onClick={() => onSave(gymnast.scoreId, score1, score2)}
						className="bg-blue-600 hover:bg-blue-700 text-white"
					>
						Enregistrer
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
