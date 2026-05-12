import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import CompetitionScheduleClient from "./CompetitionScheduleClient";

type Props = {
	params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { id } = await params;
	const schedule = await fetchQuery(api.schedule.schedule, {
		competitionId: id as Id<"competition">,
	});
	const competition =
		schedule && schedule.length > 0 ? schedule[0]?.competition : null;

	return {
		title: `Horaire | ${competition?.name || "Compétition"}`,
		description: `Ordre de passage et horaires de la compétition ${competition?.name || ""}.`,
	};
}

export default async function CompetitionSchedulePage({ params }: Props) {
	const { id } = await params;
	return <CompetitionScheduleClient id={id as Id<"competition">} />;
}
