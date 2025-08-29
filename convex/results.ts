import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";

// Live results : "20" (or with a select max ~50) last scores for a competition
/*
export const liveResults = query({
	args: {
		competitionId: v.id("competition"),
		numberOfResults: v.number(),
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

		const judgePanelIds: string[] = turnusList.flatMap(
			(turnus: Doc<"turnus">) => turnus.judgePanelsId,
		);

		const judgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_id", (q: any) => q.in("_id", judgePanelIds))
			.collect();

		const judgePanelIdSet = new Set(
			judgePanels.map((jp: Doc<"judgePanel">) => jp._id),
		);

		const scores = await ctx.db
			.query("score")
			.withIndex("by_judgePanel", (q: any) =>
				q.in("judgePanelId", Array.from(judgePanelIdSet)),
			)
			.take(numberOfResults ?? 20);

		console.log("Scores fetched:", scores);
		console.log(
			"Creation times:",
			scores.map((s) => s._creationTime),
		);

		return scores
			.sort((a, b) => b._creationTime - a._creationTime)
			.slice(0, numberOfResults ?? 20);
	},
});
*/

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

		const judgePanelIds = turnusList.flatMap(t => t.judgePanelsId);

		const judgePanels = await Promise.all(
			judgePanelIds.map(id => ctx.db.get(id))
		);

		console.log("Judge panels fetched:", judgePanels);

		const panelIds = [...new Set(judgePanels.filter(jp => jp !== null).map(jp => jp._id))];

		let fetchScores: Doc<"score">[] = [];

		for (const panelId of panelIds) {
			const scoresForPanel = await ctx.db
				.query("score")
				.withIndex("by_judgePanel", q => q.eq("judgesPanelId", panelId))
				.collect();

			fetchScores = fetchScores.concat(scoresForPanel);
		}

		const scores = fetchScores.sort((a, b) => b._creationTime - a._creationTime).slice(0, numberOfResults ?? 20);

		console.log("Scores fetched:", scores);
		console.log(
			"Creation times:",
			scores.map((s) => s._creationTime),
		);
		
		return Promise.all(
			scores.map(async (s) => {
				const gymnast = await ctx.db.get(s.gymnastId);
				const judgesPanel = await ctx.db.get(s.judgesPanelId);
				const apparatus = judgesPanel?.apparatus;
				return {
				...s,
				gymnast,
				apparatus,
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

		return results;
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

		return scores;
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
