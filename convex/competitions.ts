import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

// Créer une compétition
export const createCompetition = mutation({
	args: {
		name: v.string(),
		location: v.string(),
		startDate: v.string(),
		endDate: v.string(),
		region: v.string(),
		type: v.string(),
	},
	handler: async (
		ctx,
		{
			name,
			location,
			startDate,
			endDate,
			region,
			type,
		}: {
			name: string;
			location: string;
			startDate: string;
			endDate: string;
			region: string;
			type: string;
		},
	) => {
		const competition = await ctx.db.insert("competition", {
			name,
			location,
			startDate,
			endDate,
			region,
			type,
		});
		return competition;
	},
});

export const getCompetition = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (
		ctx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const competition = await ctx.db.get(competitionId);
		return competition;
	},
});

// suppression d'une compétition
export const deleteCompetition = mutation({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (
		ctx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		await ctx.db.delete(competitionId);
		return true;
	},
});

// Compétitions : listes des compétitons.
export const listCompetitions = query({
	args: {},
	handler: async (ctx: QueryCtx) => {
		const competitions = await ctx.db.query("competition").collect();
		return competitions;
	},
});
