import type { Metadata } from "next";
import CompetitionListClient from "./CompetitionListClient";

export const metadata: Metadata = {
	title: "Calendrier et Résultats des Compétitions de Gymnastique",
	description:
		"Consultez le calendrier complet des compétitions de gymnastique. Suivez les scores en direct, accédez aux résultats officiels et découvrez les performances des athlètes.",
	keywords: [
		"calendrier gymnastique",
		"résultats gymnastique",
		"compétition gymnastique suisse",
		"scores en direct",
		"FSG",
		"GymVaud",
	],
	alternates: {
		canonical: "/competition",
	},
	openGraph: {
		title: "Calendrier et Résultats - Podium",
		description:
			"Suivez toutes les compétitions de gymnastique en temps réel. Calendrier, horaires et résultats complets.",
		type: "website",
		url: "/competition",
	},
};

export default function CompetitionListPage() {
	return <CompetitionListClient />;
}
