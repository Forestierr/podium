import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import ScoringPageClient from "./ScoringPageClient";

type Props = {
	params: Promise<{ comp_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { comp_id } = await params;
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: comp_id as Id<"competition">,
	});

	return {
		title: `Notation | ${competition?.name || "Compétition"}`,
		description: `Interface de notation pour les juges - ${competition?.name || ""}`,
	};
}

export default async function ScoringPage({ params }: Props) {
	const { comp_id } = await params;
	return <ScoringPageClient comp_id={comp_id as Id<"competition">} />;
}
