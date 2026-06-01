import type { Metadata } from "next";
import AboutClient from "./AboutClient";

export const metadata: Metadata = {
	title: "À propos",
	description: "Découvrez l'histoire et la mission de Podium.",
	alternates: {
		canonical: "/about",
	},
};

export default function AboutPage() {
	return <AboutClient />;
}
