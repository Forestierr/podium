import type { Metadata } from "next";
import CompetitionListClient from "./CompetitionListClient";

export const metadata: Metadata = {
	title: "Calendrier des Compétitions",
	description:
		"Découvrez et suivez les compétitions de gymnastique en cours et à venir.",
	alternates: {
		canonical: "/competition",
	},
};

export default function CompetitionListPage() {
	return <CompetitionListClient />;
}
