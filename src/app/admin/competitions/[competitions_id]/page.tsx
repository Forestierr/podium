import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import CompetitionDashboardClient from "./CompetitionDashboardClient";

type Props = {
	params: Promise<{ competitions_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { competitions_id } = await params;
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: competitions_id as Id<"competition">,
	});

	return {
		title: competition?.name || "Compétition",
		description: `Gestion de la compétition ${competition?.name || ""}`,
	};
}

export default async function CompetitionDashboardPage({ params }: Props) {
	const { competitions_id } = await params;
	return (
		<CompetitionDashboardClient
			competitionId={competitions_id as Id<"competition">}
		/>
	);
}
