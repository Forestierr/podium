import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

// Create competition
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

// delete competition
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

// Get all competitions
export const listCompetitions = query({
	args: {},
	handler: async (ctx: QueryCtx) => {
		const competitions = await ctx.db.query("competition").collect();
		return competitions;
	},
});

export const updateScore = mutation({
	args: {
		scoreId: v.id("score"),
		score1: v.number(),
		score2: v.number(),
	},
	handler: async (ctx, { scoreId, score1, score2 }) => {
		const average = (score1 + score2) / 2;

		await ctx.db.patch(scoreId, {
			score1,
			score2,
			average,
			validated: false,
		});

		return true;
	},
});

// ---Validate all scores for a competition ---
export const validateAll = mutation({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		// Récupérer tous les turnus de la compétition
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		// Récupérer tous les groupes associés
		const groups: Doc<"group">[] = [];
		for (const t of turnusList) {
			const g = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
				.collect();
			groups.push(...g);
		}

		// Récupérer tous les gymnastIds
		const gymnastIds = groups.flatMap((g) => g.gymnastsId);

		// Récupérer tous les scores correspondants
		const scores: Doc<"score">[] = [];
		for (const gid of gymnastIds) {
			const s = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gid))
				.collect();
			scores.push(...s);
		}

		// Marquer tous les scores comme validés
		for (const s of scores) {
			await ctx.db.patch(s._id, { validated: true });
		}

		return true;
	},
});

// ---Gymnasts with scores for a competition ---
export const gymnastsWithScores = query({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		// Récupérer tous les groupes
		const groups: Doc<"group">[] = [];
		for (const t of turnusList) {
			const g = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
				.collect();
			groups.push(...g);
		}

		const gymnastIds = groups.flatMap((g) => g.gymnastsId);

		// Récupérer les gymnastes
		const gymnasts: Doc<"gymnast">[] = [];
		for (const gid of gymnastIds) {
			const g = await ctx.db
				.query("gymnast")
				.withIndex("by_id", (q) => q.eq("_id", gid))
				.first();
			if (g) gymnasts.push(g);
		}

		const categoryIds = gymnasts.map((g) => g.categoryId);

		const allCategories = await ctx.db.query("category").collect();

		const categories = allCategories.filter((cat) =>
			categoryIds.includes(cat._id),
		);

		// Récupérer les scores
		const scores: Doc<"score">[] = [];
		for (const gid of gymnastIds) {
			const s = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gid))
				.collect();
			scores.push(...s);
		}

		// Fusionner gymnastes et scores
		return gymnasts.map((g) => {
			const gScores = scores.filter((s) => s.gymnastId === g._id);
			return {
				id: g._id,
				lastName: g.lastName,
				firstName: g.firstName,
				category: g.categoryId,
				score1: gScores[0]?.score1 ?? 0,
				score2: gScores[0]?.score2 ?? 0,
				average: gScores[0]?.average ?? 0,
				scoreId: gScores[0]?._id ?? null,
				categories: categories.filter((cat) => cat._id === g.categoryId),
			};
		});
	},
});
