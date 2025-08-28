import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

// Create a turnus
export const createTurnus = mutation({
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
		const turnus = await ctx.db.insert("turnus", {
			date,
			startTime,
			endTime,
			side,
			competitionId,
			judgePanelsId,
		});
		return turnus;
	},
});

// Delete a turnus
export const deleteTurnus = mutation({
	args: {
		turnusId: v.id("turnus"),
	},
	handler: async (ctx, { turnusId }: { turnusId: Id<"turnus"> }) => {
		await ctx.db.delete(turnusId);
	},
});

// List turnus for a competition
export const listTurnus = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (
		ctx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const turnus = await ctx.db
			.query("turnus")
			.filter((q: any) => q.eq(q.field("competitionId"), competitionId))
			.collect();
		return turnus;
	},
});
