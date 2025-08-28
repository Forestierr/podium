import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

// Créer un tournus
export const createTournus = mutation({
	args: {
		date: v.string(),
		startTime: v.string(),
		endTime: v.string(),
		side: v.string(),
		competitionId: v.id("competition"),
		judgePanelsId: v.array(v.id("judgePanel")),
	},
	handler: async (
		ctx,
		{
			date,
			startTime,
			endTime,
			side,
			competitionId,
			judgePanelsId,
		}: {
			date: string;
			startTime: string;
			endTime: string;
			side: string;
			competitionId: Id<"competition">;
			judgePanelsId: Id<"judgePanel">[];
		},
	) => {
		const tournus = await ctx.db.insert("tournus", {
			date,
			startTime,
			endTime,
			side,
			competitionId,
			judgePanelsId,
		});
		return tournus;
	},
});

// Supprimer un tournus
export const deleteTournus = mutation({
	args: {
		tournusId: v.id("tournus"),
	},
	handler: async (ctx, { tournusId }: { tournusId: Id<"tournus"> }) => {
		await ctx.db.delete(tournusId);
	},
});

// Listes des tournus pour une compétition
export const listTournus = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (
		ctx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const tournus = await ctx.db
			.query("tournus")
			.filter((q: any) => q.eq(q.field("competitionId"), competitionId))
			.collect();
		return tournus;
	},
});
