import { v } from "convex/values";
import { type QueryCtx, action, mutation, query } from "./_generated/server";

// TODO: Starting order of gymnasts for 1 apparatus (for judges)

// Schedule : tournus with society
const schedule = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) =>
				q
					.eq("competitionId", competitionId)
					.order("date", "asc")
					.order("startTime", "asc"),
			)
			.collect();

		return tournusList;
	},
});

// TODO: Starting order : tournus, group, gymnasts, society
