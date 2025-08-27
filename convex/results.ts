import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";
import { getViewerId } from "./auth";

// Résultats live : "20" (ou avec un select max ~50) dernières note pour une compétitions
export const liveResults = query({
	args: {
		competitionId: v.id("competition"),
		numberOfResults: v.number(),
	},

	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			numberOfResults,
		}: { competitionId: string; numberOfResults?: number },
	) => {
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.collect();

		const judgePanelIds: string[] = tournusList.flatMap(
			(tournus: Doc<"tournus">) => tournus.judgePanelsId,
		);

		const judgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_id", (q: any) => q.in("_id", judgePanelIds))
			.collect();

		const judgePanelIdSet = new Set(
			judgePanels.map((jp: Doc<"judgePanel">) => jp._id),
		);

		const scores = await ctx.db
			.query("score")
            .withIndex("by_judgePanelId", (q: any) =>
                q.in("judgePanelId", Array.from(judgePanelIdSet))
            )
            .take(numberOfResults ?? 20);

        console.log("Scores fetched:", scores);
        console.log("Creation times:", scores.map(s => s._creationTime));

		return scores.sort((a, b) => b._creationTime - a._creationTime).slice(0, numberOfResults ?? 20);
	},
});

// Résultats : quels résultats (catégories) sont dispo (final = true) ?
export const availableResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.filter((q: any) => q.eq(q.field("final"), true))
			.collect();

		return results;
	},
});

// TODO: Résultats par catégorie : gymnastes d’une catégories, les 4 ou 5 notes avec classement.

// TODO: Résultats par équipe
