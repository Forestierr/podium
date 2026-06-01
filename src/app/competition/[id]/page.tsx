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

	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	const jsonLd = competition
		? {
				"@context": "https://schema.org",
				"@type": "SportsEvent",
				name: competition.name,
				startDate: competition.startDate,
				endDate: competition.endDate,
				location: {
					"@type": "Place",
					name: competition.location,
					address: {
						"@type": "PostalAddress",
						addressLocality: competition.location,
						addressCountry: "CH",
					},
				},
				description: `Compétition de gymnastique ${competition.type} à ${competition.location}.`,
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
			<CompetitionDetailClient id={id as Id<"competition">} />
		</>
	);
}
