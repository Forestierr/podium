import type { Metadata } from "next";
import CompetitionsClient from "./CompetitionsClient";

export const metadata: Metadata = {
	title: "Compétitions",
	description: "Liste des compétitions de gymnastique",
};

export default function AdminCompetitionsPage() {
	return <CompetitionsClient />;
}
