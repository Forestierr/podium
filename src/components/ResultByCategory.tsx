"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Pencil } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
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
		<div className="relative bg-card text-card-foreground border rounded-xl shadow-sm p-5 mb-4 hover:shadow-md transition-all">
			<div>
				<h3 className="text-xl font-bold mb-4 flex items-center gap-2 pr-10">
					<span className="text-primary">{result?.lastName}</span>
					<span className="font-medium">{result?.firstName}</span>
				</h3>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
					{result.scores.map((score) => (
						<div
							key={score._id}
							className="bg-muted/50 p-3 rounded-lg border border-border/50"
						>
							<p className="text-s font-bold uppercase text-muted-foreground mb-1 tracking-wider">
								{score.apparatus}
							</p>
							<div className="flex justify-between items-baseline">
								<div className="text-[14px] text-muted-foreground">
									{score.score1?.toFixed(2)} & {score.score2?.toFixed(2)}
								</div>
								<p className="font-bold text-lg text-foreground">
									{score.average?.toFixed(2)}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>

			{editable && (
				<Button
					variant="ghost"
					size="icon"
					className="absolute top-4 right-4 h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary transition-colors"
					onClick={() => setSelectedGymnast(result)}
				>
					<Pencil className="h-4 w-4" />
					<span className="sr-only">Modifier</span>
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
