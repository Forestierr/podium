import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import CompetitionResultsClient from "./CompetitionResultsClient";

type Props = {
	params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { id } = await params;
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	return {
		title: `Résultats | ${competition?.name || "Compétition"}`,
		description: `Classements et résultats officiels de la compétition ${competition?.name || ""}.`,
	};
}

export default async function CompetitionResultsPage({ params }: Props) {
	const { id } = await params;
	return <CompetitionResultsClient id={id as Id<"competition">} />;
}
