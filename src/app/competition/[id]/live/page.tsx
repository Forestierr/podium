import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import CompetitionLiveClient from "./CompetitionLiveClient";

type Props = {
	params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { id } = await params;
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	return {
		title: `🟢 Live | ${competition?.name || "Compétition"}`,
		description: `Suivez les scores en direct de la compétition ${competition?.name || ""}.`,
		alternates: {
			canonical: `/competition/${id}/live`,
		},
	};
}

export default async function CompetitionLivePage({ params }: Props) {
	const { id } = await params;
	return <CompetitionLiveClient id={id as Id<"competition">} />;
}
