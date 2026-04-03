import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createGymnast = mutation({
	args: {
		lastName: v.string(),
		firstName: v.string(),
		birthYear: v.string(),
		gender: v.string(),
		clubId: v.id("club"),
		categoryId: v.id("category"),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert("gymnast", args);
	},
});

export const listGymnasts = query({
	args: {},
	handler: async (ctx) => {
		const gymnasts = await ctx.db.query("gymnast").collect();
		
		return await Promise.all(
			gymnasts.map(async (g) => {
				const club = await ctx.db.get(g.clubId);
				const category = await ctx.db.get(g.categoryId);
				return {
					...g,
					clubName: club?.name ?? "Inconnu",
					categoryName: category?.name ?? "Inconnu",
				};
			})
		);
	},
});

export const updateGymnast = mutation({
	args: {
		id: v.id("gymnast"),
		lastName: v.string(),
		firstName: v.string(),
		birthYear: v.string(),
		gender: v.string(),
		clubId: v.id("club"),
		categoryId: v.id("category"),
	},
	handler: async (ctx, { id, ...args }) => {
		await ctx.db.patch(id, args);
	},
});

export const deleteGymnast = mutation({
	args: { id: v.id("gymnast") },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});

// Club helpers
export const listClubs = query({
	handler: async (ctx) => {
		return await ctx.db.query("club").collect();
	},
});

export const createClub = mutation({
	args: {
		name: v.string(),
		email: v.string(),
		password: v.string(),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert("club", args);
	},
});
