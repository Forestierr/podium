import { v } from "convex/values";
import { type QueryCtx, action, mutation, query } from "./_generated/server";

// TODO: Starting order of gymnasts for 1 apparatus (for judges)

// Schedule : turnus with society
const schedule = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q: any) =>
				q
					.eq("competitionId", competitionId)
					.order("date", "asc")
					.order("startTime", "asc"),
			)
			.collect();

		return turnusList;
	},
});

// TODO: Starting order : turnus, group, gymnasts, society
