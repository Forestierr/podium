import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const createCategory = mutation({
	args: {
		name: v.string(),
		gender: v.string(),
	},
	handler: async (
		ctx,
		{
			name,
			gender,
		}: {
			name: string;
			gender: string;
		},
	) => {
		await requireAdmin(ctx);
		const category = await ctx.db.insert("category", {
			name,
			gender,
		});
		return category;
	},
});

export const updateCategory = mutation({
	args: {
		id: v.id("category"),
		name: v.string(),
		gender: v.string(),
	},
	handler: async (ctx, { id, name, gender }) => {
		await requireAdmin(ctx);
		const category = await ctx.db.patch(id, {
			name,
			gender,
		});
		return category;
	},
});

export const listCategory = query({
	handler: async (ctx) => {
		const categories = await ctx.db.query("category").collect();
		return categories;
	},
});

export const getCategory = query({
	args: {
		id: v.id("category"),
	},
	handler: async (ctx, { id }) => {
		const category = await ctx.db.get(id);
		return category;
	},
});
