import { v } from "convex/values";
import { S } from "vitest/dist/chunks/config.d.D2ROskhv";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, query } from "./_generated/server";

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
		}: { competitionId: string; numberOfResults?: number },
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
		{ competitionId }: { competitionId: string },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.filter((q: any) => q.eq(q.field("final"), true))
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
		}: { competitionId: string; categoryId: string },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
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

export const allResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		// Get all available results for a competition
		const available: unknown = await ctx.runQuery(
			api.results.availableResults,
			{ competitionId: competitionId as any },
		);

		// call categoryResults for each available result
		const resultsByCategory = [];
		for (const res of available as any[]) {
			if (res.category?._id) {
				const categoryResults: any = await ctx.runQuery(
					api.results.categoryResults,
					{
						competitionId: competitionId as any,
						categoryId: res.category._id as any,
					},
				);
				resultsByCategory.push({
					category: res.category,
					results: categoryResults,
				});
			}
		}

		//console.log("All results by category:", resultsByCategory);

		return resultsByCategory;
	},
});

// TODO: RResults by team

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
		}: { competitionId: string; categoryId: string },
	) => {
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.collect();

		const groups = await ctx.db
			.query("group")
			.withIndex("by_turnus", (q: any) =>
				q.in(
					"turnusId",
					turnusList.map((t: Doc<"turnus">) => t._id),
				),
			)
			.collect();

		const gymnastIds = groups.flatMap(
			(group: Doc<"group">) => group.gymnastsId,
		);

		const gymnasts = await ctx.db
			.query("gymnast")
			.filter(
				(q: any) =>
					q.in(q.field("_id"), gymnastIds) &&
					q.eq(q.field("categoryId"), categoryId),
			)
			.collect();

		const gymnastIdSet = new Set(gymnasts.map((g: Doc<"gymnast">) => g._id));

		const scores = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q: any) =>
				q.in("gymnastId", Array.from(gymnastIdSet)),
			)
			.collect();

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
		{ competitionId, gymnastId }: { competitionId: string; gymnastId: string },
	) => {
		const gymnaste = await ctx.db
			.query("gymnast")
			.withIndex("by_id", (q: any) => q.eq("_id", gymnastId))
			.first();

		if (!gymnaste) {
			throw new Error("Gymnaste not found");
		}

		const scores = await ctx.db
			.query("score")
			.filter((q: any) => q.eq(q.field("gymnastId"), gymnastId))
			.collect();

		// TODO: ???

		return scores;
	},
});
