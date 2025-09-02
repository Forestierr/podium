"use client";

import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { useState } from "react";

import { ScoreEditModal } from "~/components/ScoreEditModal";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function CompetitionEditPage() {
	const { competitions_id } = useParams();

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	return (
		<div>
			<h1>Modifier la compétition : {competition?.name}</h1>
		</div>
	);
}
