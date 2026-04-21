import type { Metadata } from "next";
import LegalClient from "./LegalClient";

export const metadata: Metadata = {
	title: "Mentions Légales",
	description: "Informations légales concernant la plateforme Podium.",
};

export default function LegalPage() {
	return <LegalClient />;
}
