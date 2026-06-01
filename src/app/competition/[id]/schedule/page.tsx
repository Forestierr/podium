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
		alternates: {
			canonical: `/competition/${id}/schedule`,
		},
	};
}

export default async function CompetitionSchedulePage({ params }: Props) {
	const { id } = await params;

	const schedule = await fetchQuery(api.schedule.schedule, {
		competitionId: id as Id<"competition">,
	});

	const competition =
		schedule && schedule.length > 0 ? schedule[0]?.competition : null;

	const jsonLd =
		competition && schedule
			? {
					"@context": "https://schema.org",
					"@type": "Event",
					name: `Horaire - ${competition.name}`,
					description: `Ordre de passage pour la compétition ${competition.name}`,
					startDate: competition.startDate,
					endDate: competition.endDate,
					location: {
						"@type": "Place",
						name: competition.location,
					},
					subEvent: schedule.map((turnus) => ({
						"@type": "Event",
						name: `Tournus ${turnus.date} - ${turnus.startTime}h`,
						startDate: `${turnus.date}T${new Date(turnus.startTime).toISOString().split("T")[1]}`,
						location: {
							"@type": "Place",
							name: competition.location,
						},
					})),
				}
			: null;

	return (
		<>
			{jsonLd && (
				<script
					type="application/ld+json"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD standard implementation
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
					}}
				/>
			)}
			<CompetitionScheduleClient id={id as Id<"competition">} />
		</>
	);
}
