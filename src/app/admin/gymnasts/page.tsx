import type { Metadata } from "next";
import GymnastsClient from "./GymnastsClient";

export const metadata: Metadata = {
	title: "Gymnastes",
	description: "Gestion de la base de données des gymnastes",
};

export default function GymnastsPage() {
	return <GymnastsClient />;
}
