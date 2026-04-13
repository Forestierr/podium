import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

// Create a turnus
export const createTurnus = mutation({
	args: {
		date: v.string(),
		startTime: v.number(),
		endTime: v.number(),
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
			startTime: number;
			endTime: number;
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

export const updateTurnus = mutation({
	args: {
		id: v.id("turnus"),
		date: v.optional(v.string()),
		startTime: v.optional(v.number()),
		endTime: v.optional(v.number()),
		side: v.optional(v.string()),
		judgePanelsId: v.optional(v.array(v.id("judgePanel"))),
	},
	handler: async (ctx, args) => {
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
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
			.filter((q) => q.eq(q.field("competitionId"), competitionId))
			.collect();
		return turnus;
	},
});

export const getGymnastsForTurnus = query({
	args: {
		turnusId: v.id("turnus"),
	},
	handler: async (ctx, { turnusId }: { turnusId: Id<"turnus"> }) => {
		// Find all groups for the given turnus
		const groups = await ctx.db
			.query("group")
			.withIndex("by_turnus", (q) => q.eq("turnusId", turnusId))
			.collect();

		if (groups.length === 0) {
			return [];
		}

		const gymnastIds = groups.flatMap((group) => group.gymnastsId);

		const gymnasts = await Promise.all(
			gymnastIds.map((gymnastId) => ctx.db.get(gymnastId)),
		);

		const validGymnasts = gymnasts.filter(
			(gymnast): gymnast is Doc<"gymnast"> => gymnast !== null,
		);

		const categories = await ctx.db.query("category").collect();

		return validGymnasts.map((gymnast) => {
			const category = categories.find((c) => c._id === gymnast.categoryId);
			return {
				...gymnast,
				categoryName: category?.name ?? "Inconnue",
			};
		});
	},
});
