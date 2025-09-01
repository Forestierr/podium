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

function ResultStatus({ result, editable }: any) {
	return (
		<div className="flex justify-between items-center bg-white rounded shadow p-4 mb-4">
			<div>
				<h3 className="text-lg font-semibold">{result.gymnast.firstName} {result.gymnast.lastName}</h3>
				{result.scores.map((score: any) => (
					<p key={score._id}>{score.apparatus} : {score.score1} / {score.score2} = {score.average}</p>
				))}
			</div>
			{editable && (
				<Button variant="outline" size="sm">
					Edit
				</Button>
			)}
        </div>
	);
}

export default ResultStatus;