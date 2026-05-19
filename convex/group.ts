import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const createGroup = mutation({
	args: {
		apparatusCurrent: v.string(),
		apparatusStart: v.string(),
		gymnastsId: v.array(v.id("gymnast")),
		turnusId: v.id("turnus"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const groupId = await ctx.db.insert("group", {
			apparatusCurrent: args.apparatusCurrent,
			apparatusStart: args.apparatusStart,
			gymnastsId: args.gymnastsId,
			turnusId: args.turnusId,
		});
		return groupId;
	},
});

export const updateGroup = mutation({
	args: {
		id: v.id("group"),
		apparatusStart: v.optional(v.string()),
		apparatusCurrent: v.optional(v.string()),
		turnusId: v.optional(v.id("turnus")),
		gymnastsId: v.optional(v.array(v.id("gymnast"))),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
	},
});

export const deleteGroup = mutation({
	args: { id: v.id("group") },
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		await ctx.db.delete(args.id);
	},
});
