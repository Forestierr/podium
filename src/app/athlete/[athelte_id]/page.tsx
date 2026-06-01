import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import AthleteProfileClient from "./AthleteProfileClient";

type Props = {
	params: Promise<{ athelte_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { athelte_id } = await params;
	const gymnast = await fetchQuery(api.gymnast.getGymnastDetails, {
		gymnastId: athelte_id as Id<"gymnast">,
	});

	return {
		title: `${gymnast?.firstName} ${gymnast?.lastName} | Athlète`,
		description: `Profil et palmarès de ${gymnast?.firstName} ${gymnast?.lastName} sur Podium.`,
		alternates: {
			canonical: `/athlete/${athelte_id}`,
		},
	};
}

export default async function AthleteProfilePage({ params }: Props) {
	const { athelte_id } = await params;

	const gymnast = await fetchQuery(api.gymnast.getGymnastDetails, {
		gymnastId: athelte_id as Id<"gymnast">,
	});

	const jsonLd = gymnast
		? {
				"@context": "https://schema.org",
				"@type": "Person",
				name: `${gymnast.firstName} ${gymnast.lastName}`,
				gender: gymnast.gender,
				memberOf: {
					"@type": "SportsOrganization",
					name: gymnast.clubName,
				},
				description: `Athlète de gymnastique dans la catégorie ${gymnast.categoryName} au club ${gymnast.clubName}.`,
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
				name: "Athlètes",
				item: `${process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch"}/competition`,
			},
			{
				"@type": "ListItem",
				position: 3,
				name: gymnast ? `${gymnast.firstName} ${gymnast.lastName}` : "Profil",
				item: `${process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.ch"}/athlete/${athelte_id}`,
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
			<AthleteProfileClient athlete_id={athelte_id as Id<"gymnast">} />
		</>
	);
}
