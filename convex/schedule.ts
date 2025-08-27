import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";
import { getViewerId } from "./auth";


// TODO: Listes de départs des gymnastes pour 1 engins (pour les juges)

// Horaire : tournus avec société
const schedule = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) => q
                .eq("competitionId", competitionId)
                .order("date", "asc")
                .order("startTime", "asc"),
			)
			.collect();

		return tournusList;
	},
});

// TODO: Liste de départ : tournus, group, gymnastes, société