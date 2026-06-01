import type { Metadata } from "next";
import LegalClient from "./LegalClient";

export const metadata: Metadata = {
	title: "Mentions Légales",
	description: "Informations légales concernant la plateforme Podium.",
	alternates: {
		canonical: "/legal",
	},
};

export default function LegalPage() {
	return <LegalClient />;
}
