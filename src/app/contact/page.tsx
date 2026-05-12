import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
	title: "Contact",
	description: "Contactez l'équipe Podium pour toute question.",
};

export default function ContactPage() {
	return <ContactClient />;
}
