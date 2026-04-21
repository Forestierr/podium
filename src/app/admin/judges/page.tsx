import type { Metadata } from "next";
import JudgesClient from "./JudgesClient";

export const metadata: Metadata = {
	title: "Juges",
	description: "Gestion des juges et des invitations",
};

export default function JudgesPage() {
	return <JudgesClient />;
}
