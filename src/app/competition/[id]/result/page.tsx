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
		alternates: {
			canonical: `/competition/${id}/result`,
		},
	};
}

export default async function CompetitionResultsPage({ params }: Props) {
	const { id } = await params;

	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	const jsonLd = competition
		? {
				"@context": "https://schema.org",
				"@type": "Dataset",
				name: `Résultats - ${competition.name}`,
				description: `Classements officiels de la compétition de gymnastique ${competition.name}.`,
				url: `${process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch"}/competition/${id}/result`,
				isAccessibleForFree: true,
				keywords: ["gymnastique", "résultats", "classement", competition.name],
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
			<CompetitionResultsClient id={id as Id<"competition">} />
		</>
	);
}
