import { v } from "convex/values";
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
		numberOfResults: v.number(),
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
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const judgePanelIds: Id<"judgePanel">[] = turnusList.flatMap(
			(turnus: Doc<"turnus">) => turnus.judgePanelsId as Id<"judgePanel">[],
		);

		const judgePanels: Doc<"judgePanel">[] = [];
		for (const id of judgePanelIds) {
			const panel = await ctx.db.get(id);
			if (panel) judgePanels.push(panel);
		}

		const judgePanelIdSet = new Set(
			judgePanels.map((jp: Doc<"judgePanel">) => jp._id),
		);

		let scores: Doc<"score">[] = [];
		for (const judgePanelId of judgePanelIdSet) {
			const panelScores = await ctx.db
				.query("score")
				.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", judgePanelId))
				.collect();
			scores = scores.concat(panelScores);
		}

		// Limite au nombre de résultats demandé
		scores = scores
			.sort((a, b) => b._creationTime - a._creationTime)
			.slice(0, numberOfResults ?? 20);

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

		return results;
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
		// Récupère tous les turnus de la compétition
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const judgePanelsId = turnusList.flatMap((turnus) => turnus.judgePanelsId);
		const judgePanels: Doc<"judgePanel">[] = [];
		for (const id of judgePanelsId) {
			const panel = await ctx.db.get(id);
			if (panel) judgePanels.push(panel);
		}

		// Récupère tous les groupes liés à ces turnus
		let groups: Doc<"group">[] = [];
		for (const turnus of turnusList) {
			const turnusGroups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groups = groups.concat(turnusGroups);
		}

		// Récupère tous les gymnastes des groupes, filtrés par catégorie
		const gymnasts: Doc<"gymnast">[] = [];
		for (const group of groups) {
			for (const gymnastId of group.gymnastsId) {
				const gymnast = await ctx.db.get(gymnastId);
				if (gymnast && gymnast.categoryId === categoryId) {
					gymnasts.push(gymnast);
				}
			}
		}

		// Récupère tous les scores des gymnastes trouvés
		let scores: Doc<"score">[] = [];
		for (const gymnast of gymnasts) {
			const gymnastScores = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnast._id))
				.collect();
			scores = scores.concat(gymnastScores);
		}

		const result = [];
		for (const gymnast of gymnasts) {
			const gymnastScores = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnast._id))
				.collect();

			const scoresWithApparatus = gymnastScores.map((score) => {
				const panel = judgePanels.find((jp) => jp._id === score.judgesPanelId);
				return {
					...score,
					apparatus: panel ? panel.apparatus : null,
				};
			});

			result.push({
				gymnast,
				scores: scoresWithApparatus,
			});
		}

		return result;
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
		// Publish the results for the specified category in the competition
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

		// Récupère tous les groupes liés aux turnus
		let groups: Doc<"group">[] = [];
		for (const turnus of turnusList) {
			const turnusGroups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groups = groups.concat(turnusGroups);
		}

		// Récupère tous les gymnastes des groupes, filtrés par catégorie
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
