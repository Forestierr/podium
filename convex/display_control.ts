import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const getDisplayControl = query({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		return await ctx.db
			.query("displayControl")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.unique();
	},
});

export const updateDisplayControl = mutation({
	args: {
		competitionId: v.id("competition"),
		view: v.string(),
		categoryId: v.optional(v.id("category")),
		mode: v.string(),
		revealIndex: v.optional(v.number()),
		theme: v.optional(v.string()),
		scale: v.optional(v.number()),
		showHeader: v.optional(v.boolean()),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		const existing = await ctx.db
			.query("displayControl")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", args.competitionId),
			)
			.unique();

		const data = {
			competitionId: args.competitionId,
			view: args.view,
			categoryId: args.categoryId,
			mode: args.mode,
			revealIndex: args.revealIndex,
			theme: args.theme,
			scale: args.scale,
			showHeader: args.showHeader,
			lastUpdated: Date.now(),
		};

		if (existing) {
			await ctx.db.patch(existing._id, data);
		} else {
			await ctx.db.insert("displayControl", data);
		}
	},
});
