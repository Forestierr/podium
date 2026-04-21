import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import AthleteProfileClient from "./AthleteProfileClient";

type Props = {
	params: Promise<{ athelte_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { athelte_id } = await params;
	const gymnast = await fetchQuery(api.gymnast.getGymnastDetails, {
		gymnastId: athelte_id as Id<"gymnast">,
	});

	return {
		title: `${gymnast?.firstName} ${gymnast?.lastName} | Athlète`,
		description: `Profil et palmarès de ${gymnast?.firstName} ${gymnast?.lastName} sur Podium.`,
	};
}

export default async function AthleteProfilePage({ params }: Props) {
	const { athelte_id } = await params;
	return <AthleteProfileClient athlete_id={athelte_id as Id<"gymnast">} />;
}
