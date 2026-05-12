import type { Metadata } from "next";
import JudgeLoginClient from "./JudgeLoginClient";

export const metadata: Metadata = {
	title: "Connexion Juge",
	description: "Espace sécurisé pour la saisie des notes par les juges.",
};

export default function JudgeLoginPage() {
	return <JudgeLoginClient />;
}
