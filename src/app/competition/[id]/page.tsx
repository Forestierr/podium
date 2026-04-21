import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import CompetitionDetailClient from "./CompetitionDetailClient";

type Props = {
	params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { id } = await params;
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	return {
		title: competition?.name || "Détails Compétition",
		description: `Suivez la compétition ${competition?.name || ""} en direct sur Podium.`,
	};
}

export default async function CompetitionDetailPage({ params }: Props) {
	const { id } = await params;
	return <CompetitionDetailClient id={id as Id<"competition">} />;
}
