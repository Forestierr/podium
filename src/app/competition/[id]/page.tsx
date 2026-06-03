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

	const title = competition
		? `${competition.name} | Calendrier et Résultats`
		: "Détails Compétition";
	const description = competition
		? `Suivez ${competition.name} à ${competition.location} en temps réel. Découvrez les horaires, les tournus et les résultats complets sur Podium.`
		: "Suivez la compétition en direct sur Podium.";

	return {
		title,
		description,
		keywords: competition
			? [
					competition.name,
					competition.location,
					competition.type,
					"gymnastique",
					"résultats",
					"live",
				]
			: ["gymnastique", "résultats", "live"],
		alternates: {
			canonical: `/competition/${id}`,
		},
		openGraph: {
			title,
			description,
			type: "website",
			url: `/competition/${id}`,
		},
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

	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Accueil",
				item: process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch",
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Compétitions",
				item: `${process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch"}/competition`,
			},
			{
				"@type": "ListItem",
				position: 3,
				name: competition?.name || "Détails",
				item: `${process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch"}/competition/${id}`,
			},
		],
	};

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
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD standard implementation
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
				}}
			/>
			<CompetitionDetailClient id={id as Id<"competition">} />
		</>
	);
}
