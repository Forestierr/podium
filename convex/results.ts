import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
	type MutationCtx,
	type QueryCtx,
	action,
	mutation,
	query,
} from "./_generated/server";

// Live results : "20" (or with a select max ~50) last scores for a competition
export const liveResults = query({
	args: {
		competitionId: v.id("competition"),
		numberOfResults: v.optional(v.number()),
	},

	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			numberOfResults,
		}: { competitionId: Id<"competition">; numberOfResults?: number },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.collect();

		const judgePanelIds = turnusList.flatMap((t) => t.judgePanelsId);

		const judgePanels = await Promise.all(
			judgePanelIds.map((id) => ctx.db.get(id)),
		);

		const panelIds = [
			...new Set(judgePanels.filter((jp) => jp !== null).map((jp) => jp._id)),
		];

		let fetchScores: Doc<"score">[] = [];

		for (const panelId of panelIds) {
			const scoresForPanel = await ctx.db
				.query("score")
				.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panelId))
				.collect();

			fetchScores = fetchScores.concat(scoresForPanel);
		}

		const scores = fetchScores
			.sort((a, b) => b._creationTime - a._creationTime)
			.slice(0, numberOfResults ?? 20);

		const gymnastIds = [...new Set(scores.map((s) => s.gymnastId))];
		const gymnasts = await Promise.all(gymnastIds.map((id) => ctx.db.get(id)));
		const gymnastMap = new Map(
			gymnasts.filter((g) => g !== null).map((g) => [g?._id, g!]),
		);

		const clubs: Doc<"club">[] = [];
		for (const g of gymnasts) {
			if (g?.clubId && !clubs.some((c) => c._id === g.clubId)) {
				const club = await ctx.db.get(g.clubId);
				if (club) {
					clubs.push(club);
				}
			}
		}
		const clubMap = new Map(clubs.map((c) => [c._id, c]));

		const categoryIds = [
			...new Set(
				gymnasts.filter((g) => g?.categoryId).map((g) => g?.categoryId),
			),
		];
		const categories = await Promise.all(
			categoryIds.map((id) => ctx.db.get(id!)),
		);
		const categoryMap = new Map(
			categories.filter((c) => c !== null).map((c) => [c?._id, c!]),
		);

		return Promise.all(
			scores.map(async (s) => {
				const gymnast = await ctx.db.get(s.gymnastId);
				const judgesPanel = await ctx.db.get(s.judgesPanelId);
				const apparatus = judgesPanel?.apparatus;
				const club = gymnast?.clubId
					? (clubMap.get(gymnast.clubId)?.name ?? null)
					: null;
				const category = gymnast?.categoryId
					? (categoryMap.get(gymnast.categoryId)?.name ?? null)
					: null;
				return {
					...s,
					gymnast,
					apparatus,
					club,
					category,
				};
			}),
		);
	},
});

// Results : available results (final = true)
export const availableResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.filter((q) => q.eq(q.field("final"), true))
			.collect();

		return await Promise.all(
			results.map(async (result) => {
				const category = result.categoryId
					? await ctx.db.get(result.categoryId)
					: null;
				return {
					...result,
					category,
				};
			}),
		);
	},
});

export const allResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		// Get all available results for a competition
		const available: unknown = await ctx.runQuery(
			api.results.availableResults,
			{ competitionId: competitionId },
		);

		// call categoryResults for each available result
		const resultsByCategory = [];
		for (const res of available as any[]) {
			if (res.category?._id) {
				const categoryResults: any = await ctx.runQuery(
					api.results.categoryResults,
					{
						competitionId: competitionId as Id<"competition">,
						categoryId: res.category._id as Id<"category">,
					},
				);
				resultsByCategory.push({
					category: res.category,
					results: categoryResults,
				});
			}
		}

		console.log("Results by category:", resultsByCategory);

		return resultsByCategory;
	},
});

export const getResultByCategory = query({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			categoryId,
		}: {
			competitionId: Id<"competition">;
			categoryId: Id<"category">;
		},
	) => {
		return await ctx.db
			.query("result")
			.withIndex("by_competition_and_category", (q) =>
				q.eq("competitionId", competitionId).eq("categoryId", categoryId),
			)
			.collect();
	},
});

// Results by category : gymnasts of a category, the scores with total.
export const categoryResults = query({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			categoryId,
		}: { competitionId: Id<"competition">; categoryId: Id<"category"> },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const groups: Doc<"group">[] = [];

		for (const turnus of turnusList) {
			const groupForTurnus = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();

			groups.push(...groupForTurnus);
		}

		const gymnastIds = groups.flatMap(
			(group: Doc<"group">) => group.gymnastsId,
		);

		const gymnasts = (
			await Promise.all(gymnastIds.map((id) => ctx.db.get(id)))
		).filter((g) => g !== null && g.categoryId === categoryId);

		const gymnastIdSet = new Set(
			gymnasts.filter((g): g is Doc<"gymnast"> => g !== null).map((g) => g._id),
		);

		const clubs: Doc<"club">[] = [];

		for (const g of gymnasts) {
			if (g?.clubId && !clubs.some((c) => c._id === g.clubId)) {
				const club = await ctx.db.get(g.clubId);
				if (club) {
					clubs.push(club);
				}
			}
		}
		const clubMap = new Map(clubs.map((c) => [c._id, c]));

		let scores: Doc<"score">[] = [];
		for (const gymnastId of gymnastIdSet) {
			const s = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
				.collect();
			scores = scores.concat(s);
		}

		const judgesPanelIds = [...new Set(scores.map((s) => s.judgesPanelId))];
		const judgesPanels = await Promise.all(
			judgesPanelIds.map((id) => ctx.db.get(id)),
		);
		const judgesPanelMap = new Map(
			judgesPanels.filter((jp) => jp !== null).map((jp) => [jp?._id, jp!]),
		);

		scores = scores.map((s) => ({
			...s,
			apparatus: judgesPanelMap.get(s.judgesPanelId)?.apparatus || null,
		}));

		const results = gymnasts
			.filter((g): g is Doc<"gymnast"> => g !== null)
			.map((g) => {
				const gscores = scores.filter((s) => s.gymnastId === g._id);
				const total = gscores.reduce((sum, s) => sum + (s.average ?? 0), 0);
				const club = g.clubId ? (clubMap.get(g.clubId)?.name ?? null) : null;
				return {
					...g,
					scores: gscores,
					total,
					club,
				};
			});

		results.sort((a, b) => b.total - a.total);

		return results.map((g, i) => ({
			...g,
			rank: i + 1,
		}));
	},
});

export const results = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.filter((q) => q.eq(q.field("final"), true))
			.collect();

		const categoriesId = results.map((result) => result.categoryId);
		const categories: Doc<"category">[] = [];
		for (const id of categoriesId) {
			const cat = await ctx.db.get(id);
			if (cat) categories.push(cat);
		}

		return results.map((result) => ({
			...result,
			category: categories.find((cat) => cat._id === result.categoryId),
		}));
	},
});

export const validateCategoryResults = mutation({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: MutationCtx,
		{
			competitionId,
			categoryId,
		}: { competitionId: Id<"competition">; categoryId: Id<"category"> },
	) => {
		// Validate the results for the specified category in the competition
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition_and_category", (q) =>
				q.eq("competitionId", competitionId).eq("categoryId", categoryId),
			)
			.collect();

		for (const result of results) {
			await ctx.db.patch(result._id, { checked: true });
		}

		return results;
	},
});

export const publishCategoryResults = mutation({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: MutationCtx,
		{
			competitionId,
			categoryId,
		}: { competitionId: Id<"competition">; categoryId: Id<"category"> },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition_and_category", (q) =>
				q.eq("competitionId", competitionId).eq("categoryId", categoryId),
			)
			.collect();

		for (const result of results) {
			await ctx.db.patch(result._id, { final: true });
		}

		return results;
	},
});

// TODO: Results by team

// Scores for verification
export const scoresToVerify = query({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			categoryId,
		}: { competitionId: Id<"competition">; categoryId: Id<"category"> },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		let groups: Doc<"group">[] = [];
		for (const turnus of turnusList) {
			const turnusGroups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groups = groups.concat(turnusGroups);
		}

		const gymnasts: Doc<"gymnast">[] = [];
		for (const group of groups) {
			for (const gymnastId of group.gymnastsId) {
				const gymnast = await ctx.db.get(gymnastId);
				if (gymnast && gymnast.categoryId === categoryId) {
					gymnasts.push(gymnast);
				}
			}
		}

		const gymnastIdSet = new Set(gymnasts.map((g: Doc<"gymnast">) => g._id));

		let scores: Doc<"score">[] = [];
		for (const gymnastId of gymnastIdSet) {
			const gymnastScores = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
				.collect();
			scores = scores.concat(gymnastScores);
		}

		const gymnastScores = scores.filter((score: Doc<"score">) =>
			gymnasts.some((g: Doc<"gymnast">) => g._id === score.gymnastId),
		);
		return gymnastScores;
	},
});

// Scores for a gymnast: scores of a gymnast for a competition.
export const gymnastScores = query({
	args: {
		competitionId: v.id("competition"),
		gymnastId: v.id("gymnast"),
	},

	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			gymnastId,
		}: { competitionId: Id<"competition">; gymnastId: Id<"gymnast"> },
	) => {
		const gymnaste = await ctx.db
			.query("gymnast")
			.withIndex("by_id", (q) => q.eq("_id", gymnastId))
			.first();

		if (!gymnaste) {
			throw new Error("Gymnaste not found");
		}

		const scores = await ctx.db
			.query("score")
			.filter((q) => q.eq(q.field("gymnastId"), gymnastId))
			.collect();

		// TODO: ???

		return scores;
	},
});
