"use client";

import { motion } from "framer-motion";
import React from "react";
import { useState } from "react";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";

import GymnastCard from "~/components/GymnastCard";

export default function AdminGymnastsPage({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	const gymnasts = useQuery(api.judge.listGymnastsForCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.8 }}
			className="px-6 py-10 grid gap-6"
		>
			{gymnasts?.map((g) => (
				<GymnastCard key={g._id} {...g} />
			))}
		</motion.div>
	);
}
