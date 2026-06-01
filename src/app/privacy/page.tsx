import type { Metadata } from "next";
import PrivacyClient from "./PrivacyClient";

export const metadata: Metadata = {
	title: "Politique de Confidentialité",
	description: "Comment nous protégeons vos données sur Podium.",
	alternates: {
		canonical: "/privacy",
	},
};

export default function PrivacyPage() {
	return <PrivacyClient />;
}
