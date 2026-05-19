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
import { requireAdmin } from "./auth_helpers";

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
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const judgePanelIds = [
			...new Set(turnusList.flatMap((t) => t.judgePanelsId)),
		];

		const judgePanels = await Promise.all(
			judgePanelIds.map((id) => ctx.db.get(id)),
		);

		const panelIds = judgePanels
			.filter((jp): jp is Doc<"judgePanel"> => jp !== null)
			.map((jp) => jp._id);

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
			gymnasts
				.filter((g): g is Doc<"gymnast"> => g !== null)
				.map((g) => [g._id, g]),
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
				gymnasts
					.filter((g): g is Doc<"gymnast"> => g !== null && !!g.categoryId)
					.map((g) => g.categoryId),
			),
		];
		const categories = await Promise.all(
			categoryIds.map((id) => ctx.db.get(id)),
		);
		const categoryMap = new Map(
			categories
				.filter((c): c is Doc<"category"> => c !== null)
				.map((c) => [c._id, c]),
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
	): Promise<
		{
			category: Doc<"category">;
			results: Array<{
				id: Id<"gymnast">;
				firstName: string;
				lastName: string;
				birthYear: string;
				scores: Array<{
					_id: Id<"score">;
					apparatus: string;
					score1: number;
					score2: number;
					average: number;
				}>;
				total: number;
				club: string | null;
				rank: number;
			}>;
		}[]
	> => {
		// Get all available results for a competition
		const available = await ctx.runQuery(api.results.availableResults, {
			competitionId: competitionId,
		});

		// call categoryResults for each available result
		const resultsByCategory: {
			category: Doc<"category">;
			results: Array<
				Awaited<ReturnType<typeof getCategoryResultsInternal>>[number]
			>;
		}[] = [];
		const availableResultsList = available as {
			category: Doc<"category"> | null;
			_id: Id<"result">;
			_creationTime: number;
			competitionId: Id<"competition">;
			categoryId: Id<"category">;
			checked: boolean;
			final: boolean;
		}[];

		// deduplicate categories
		const seenCategoryIds = new Set<string>();
		const uniqueAvailableResults = [];
		for (const res of availableResultsList) {
			if (res.category?._id && !seenCategoryIds.has(res.category._id)) {
				seenCategoryIds.add(res.category._id);
				uniqueAvailableResults.push(res);
			}
		}

		for (const res of uniqueAvailableResults) {
			if (res.category?._id) {
				const categoryResultsData = await getCategoryResultsInternal(
					ctx,
					competitionId,
					res.category._id as Id<"category">,
				);
				resultsByCategory.push({
					category: res.category,
					results: categoryResultsData,
				});
			}
		}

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

export async function getCategoryResultsInternal(
	ctx: QueryCtx,
	competitionId: Id<"competition">,
	categoryId: Id<"category">,
) {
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

	const gymnastIds = [
		...new Set(groups.flatMap((group: Doc<"group">) => group.gymnastsId)),
	];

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

	// Pre-fetch all scores to get judge panels
	const allRawScores = [];
	for (const gymnastId of gymnastIdSet) {
		const s = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
			.collect();
		allRawScores.push(...s);
	}

	const competitionJudgePanels = await ctx.db
		.query("judgePanel")
		.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
		.collect();
	const competitionJudgePanelIds = new Set(
		competitionJudgePanels.map((jp) => jp._id),
	);

	const competitionScores = allRawScores.filter((s) =>
		competitionJudgePanelIds.has(s.judgesPanelId),
	);

	const judgesPanelMap = new Map(
		competitionJudgePanels.map((jp) => [jp._id, jp]),
	);

	const allScores = competitionScores.map((score) => ({
		...score,
		apparatus: judgesPanelMap.get(score.judgesPanelId)?.apparatus || "Inconnu",
	}));

	const results = gymnasts
		.filter((g): g is Doc<"gymnast"> => g !== null)
		.map((g) => {
			const gscores = allScores.filter((s) => s.gymnastId === g._id);
			const total = gscores.reduce((sum, s) => sum + (s.average ?? 0), 0);
			const club = g.clubId ? (clubMap.get(g.clubId)?.name ?? null) : null;
			// Sort individual scores descending for tie-breaking
			const sortedIndividualScores = gscores
				.map((s) => s.average ?? 0)
				.sort((a, b) => b - a);

			return {
				...g,
				id: g._id,
				scores: gscores,
				sortedIndividualScores,
				total,
				club,
			};
		});

	results.sort((a, b) => {
		// 1. Total score
		if (Math.abs(b.total - a.total) > 0.0001) {
			return b.total - a.total;
		}

		// 2. Highest individual scores
		const maxLen = Math.max(
			a.sortedIndividualScores.length,
			b.sortedIndividualScores.length,
		);
		for (let i = 0; i < maxLen; i++) {
			const scoreA = a.sortedIndividualScores[i] ?? 0;
			const scoreB = b.sortedIndividualScores[i] ?? 0;
			if (Math.abs(scoreB - scoreA) > 0.0001) {
				return scoreB - scoreA;
			}
		}

		// 3. Youngest first (higher birthYear value means younger)
		const yearA = Number.parseInt(a.birthYear) || 0;
		const yearB = Number.parseInt(b.birthYear) || 0;
		if (yearA !== yearB) {
			return yearB - yearA;
		}

		return 0;
	});

	return results.map((g, i) => ({
		...g,
		rank: i + 1,
	}));
}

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
		return await getCategoryResultsInternal(ctx, competitionId, categoryId);
	},
});

export const listResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		await requireAdmin(ctx);
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const resultsWithStats = [];

		for (const res of results) {
			const category = await ctx.db.get(res.categoryId);
			let totalGymnasts = 0;
			let fullyScoredGymnasts = 0;
			const processedGymnastIds = new Set<string>();

			for (const turnus of turnuses) {
				const groups = await ctx.db
					.query("group")
					.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
					.collect();

				for (const group of groups) {
					for (const gymnastId of group.gymnastsId) {
						const gIdStr = String(gymnastId);
						if (processedGymnastIds.has(gIdStr)) continue;

						const gymnast = await ctx.db.get(gymnastId);
						if (
							gymnast &&
							String(gymnast.categoryId) === String(res.categoryId)
						) {
							processedGymnastIds.add(gIdStr);
							totalGymnasts++;

							// Determine relevant apparatuses for this gymnast based on gender
							const isBoy = category?.gender === "M";
							const relevantApparatuses = isBoy
								? ["SOL", "ST", "BP", "RE"]
								: ["SOL", "AB", "ST", "RE"];

							// Check if gymnast has scores for all RELEVANT panels in this turnus
							const turnusRelevantPanels: Id<"judgePanel">[] = [];
							for (const pid of turnus.judgePanelsId) {
								const panel = await ctx.db.get(pid);
								if (panel && relevantApparatuses.includes(panel.apparatus)) {
									turnusRelevantPanels.push(pid);
								}
							}

							const expectedScores = turnusRelevantPanels.length;
							if (expectedScores > 0) {
								const scores = await ctx.db
									.query("score")
									.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
									.collect();

								const turnusScoresCount = scores.filter((s) =>
									turnusRelevantPanels.some(
										(pid) => String(pid) === String(s.judgesPanelId),
									),
								).length;

								if (turnusScoresCount >= expectedScores) {
									fullyScoredGymnasts++;
								}
							} else {
								// If no relevant apparatuses in this turnus for this gymnast,
								// we consider them "fully scored" for this turnus (it's a no-op turnus for them)
								// Wait, if totalGymnasts is incremented, we need to decide if they are "fullyScored".
								// In the original logic, if expectedScores was 0, they weren't counted as fullyScored.
								// But they should be if they have nothing to do.
								fullyScoredGymnasts++;
							}
						}
					}
				}
			}

			resultsWithStats.push({
				...res,
				category,
				stats: {
					totalGymnasts,
					fullyScoredGymnasts,
				},
			});
		}
		return resultsWithStats;
	},
});

export const generateResults = mutation({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		await requireAdmin(ctx);
		// 1. Get all turnuses for the competition
		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		// 2. Get all groups for these turnuses
		const groups = [];
		for (const turnus of turnuses) {
			const turnusGroups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groups.push(...turnusGroups);
		}

		// 3. Get all unique gymnast IDs
		const gymnastIds = [...new Set(groups.flatMap((g) => g.gymnastsId))];

		// 4. Get categories for these gymnasts
		const categoryIds = new Set<Id<"category">>();
		for (const gid of gymnastIds) {
			const gymnast = await ctx.db.get(gid);
			if (gymnast) {
				categoryIds.add(gymnast.categoryId);
			}
		}

		// 5. Create result entries for each category if they don't exist
		for (const categoryId of categoryIds) {
			const existing = await ctx.db
				.query("result")
				.withIndex("by_competition_and_category", (q) =>
					q.eq("competitionId", competitionId).eq("categoryId", categoryId),
				)
				.unique();

			if (!existing) {
				await ctx.db.insert("result", {
					competitionId,
					categoryId,
					checked: false,
					final: false,
				});
			}
		}

		return true;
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
		await requireAdmin(ctx);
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

export const unvalidateCategoryResults = mutation({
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
		await requireAdmin(ctx);
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition_and_category", (q) =>
				q.eq("competitionId", competitionId).eq("categoryId", categoryId),
			)
			.collect();

		for (const result of results) {
			await ctx.db.patch(result._id, { checked: false, final: false });
		}

		return results;
	},
});

export const batchValidateResults = mutation({
	args: {
		competitionId: v.id("competition"),
		categoryIds: v.array(v.id("category")),
	},
	handler: async (ctx, { competitionId, categoryIds }) => {
		await requireAdmin(ctx);
		for (const categoryId of categoryIds) {
			const result = await ctx.db
				.query("result")
				.withIndex("by_competition_and_category", (q) =>
					q.eq("competitionId", competitionId).eq("categoryId", categoryId),
				)
				.unique();
			if (result && !result.checked) {
				await ctx.db.patch(result._id, { checked: true });
			}
		}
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
		await requireAdmin(ctx);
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

export const unpublishCategoryResults = mutation({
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
		await requireAdmin(ctx);
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition_and_category", (q) =>
				q.eq("competitionId", competitionId).eq("categoryId", categoryId),
			)
			.collect();

		for (const result of results) {
			await ctx.db.patch(result._id, { final: false });
		}

		return results;
	},
});

export const batchPublishResults = mutation({
	args: {
		competitionId: v.id("competition"),
		categoryIds: v.array(v.id("category")),
	},
	handler: async (ctx, { competitionId, categoryIds }) => {
		await requireAdmin(ctx);
		for (const categoryId of categoryIds) {
			const result = await ctx.db
				.query("result")
				.withIndex("by_competition_and_category", (q) =>
					q.eq("competitionId", competitionId).eq("categoryId", categoryId),
				)
				.unique();
			if (result?.checked && !result.final) {
				await ctx.db.patch(result._id, { final: true });
			}
		}
	},
});

async function getGenderResultsInternal(
	ctx: QueryCtx,
	competitionId: Id<"competition">,
	gender: string,
) {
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

	const gymnastIds = [
		...new Set(groups.flatMap((group: Doc<"group">) => group.gymnastsId)),
	];

	const gymnasts = (
		await Promise.all(gymnastIds.map((id) => ctx.db.get(id)))
	).filter((g) => g !== null && g.gender === gender);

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

	// Pre-fetch all scores to get judge panels
	const allRawScores = [];
	for (const gymnastId of gymnastIdSet) {
		const s = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
			.collect();
		allRawScores.push(...s);
	}

	const competitionJudgePanels = await ctx.db
		.query("judgePanel")
		.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
		.collect();
	const competitionJudgePanelIds = new Set(
		competitionJudgePanels.map((jp) => jp._id),
	);

	const competitionScores = allRawScores.filter((s) =>
		competitionJudgePanelIds.has(s.judgesPanelId),
	);

	const judgesPanelMap = new Map(
		competitionJudgePanels.map((jp) => [jp._id, jp]),
	);

	const allScores = competitionScores.map((score) => ({
		...score,
		apparatus: judgesPanelMap.get(score.judgesPanelId)?.apparatus || "Inconnu",
	}));

	const results = gymnasts
		.filter((g): g is Doc<"gymnast"> => g !== null)
		.map((g) => {
			const gscores = allScores.filter((s) => s.gymnastId === g._id);
			const total = gscores.reduce((sum, s) => sum + (s.average ?? 0), 0);
			const club = g.clubId ? (clubMap.get(g.clubId)?.name ?? null) : null;
			// Sort individual scores descending for tie-breaking
			const sortedIndividualScores = gscores
				.map((s) => s.average ?? 0)
				.sort((a, b) => b - a);

			return {
				...g,
				id: g._id,
				scores: gscores,
				sortedIndividualScores,
				total,
				club,
			};
		});

	results.sort((a, b) => {
		// 1. Total score
		if (Math.abs(b.total - a.total) > 0.0001) {
			return b.total - a.total;
		}

		// 2. Highest individual scores
		const maxLen = Math.max(
			a.sortedIndividualScores.length,
			b.sortedIndividualScores.length,
		);
		for (let i = 0; i < maxLen; i++) {
			const scoreA = a.sortedIndividualScores[i] ?? 0;
			const scoreB = b.sortedIndividualScores[i] ?? 0;
			if (Math.abs(scoreB - scoreA) > 0.0001) {
				return scoreB - scoreA;
			}
		}

		// 3. Youngest first (higher birthYear value means younger)
		const yearA = Number.parseInt(a.birthYear) || 0;
		const yearB = Number.parseInt(b.birthYear) || 0;
		if (yearA !== yearB) {
			return yearB - yearA;
		}

		return 0;
	});

	return results.map((g, i) => ({
		...g,
		rank: i + 1,
	}));
}

export const allResultsByGenderForExport = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx,
		{ competitionId },
	): Promise<{
		competition: Doc<"competition">;
		isProvisional: boolean;
		isUnpublished: boolean;
		data: Array<{
			category: { name: string; gender: string };
			athletes: Array<{
				id: Id<"gymnast">;
				firstName: string;
				lastName: string;
				birthYear: string;
				scores: Array<{
					_id: Id<"score">;
					apparatus: string;
					score1: number;
					score2: number;
					average: number;
				}>;
				total: number;
				club: string | null;
				rank: number;
			}>;
		}>;
	}> => {
		await requireAdmin(ctx);
		// 1. Get competition info
		const competition = await ctx.db.get(competitionId);
		if (!competition) throw new Error("Compétition non trouvée");

		// 2. Determine statuses (provisional, unpublished)
		// We reuse the logic from allResultsForExport by checking all categories involved
		const resultsEntries = await ctx.db
			.query("result")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const involvedCategoryIds = new Set<string>();
		for (const turnus of turnuses) {
			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();

			for (const group of groups) {
				for (const gymnastId of group.gymnastsId) {
					const gymnast = await ctx.db.get(gymnastId);
					if (gymnast) {
						involvedCategoryIds.add(String(gymnast.categoryId));
					}
				}
			}
		}

		const resultByCat = new Map(
			resultsEntries.map((re) => [String(re.categoryId), re]),
		);

		const isProvisional =
			involvedCategoryIds.size === 0 ||
			Array.from(involvedCategoryIds).some((catId) => {
				const re = resultByCat.get(catId);
				return !re || !re.checked;
			});

		const isUnpublished =
			!isProvisional &&
			Array.from(involvedCategoryIds).some((catId) => {
				const re = resultByCat.get(catId);
				return !re || !re.final;
			});

		// 3. Get results for each gender
		const exportData = [];

		for (const gender of ["F", "M"]) {
			const athletes = await getGenderResultsInternal(
				ctx,
				competitionId,
				gender,
			);

			if (athletes.length > 0) {
				exportData.push({
					category: {
						name: gender === "F" ? "Classement Féminin" : "Classement Masculin",
						gender: gender,
					},
					athletes: athletes,
				});
			}
		}

		return {
			competition,
			isProvisional,
			isUnpublished,
			data: exportData,
		};
	},
});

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
		await requireAdmin(ctx);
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

		const competitionJudgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();
		const competitionJudgePanelIds = new Set(
			competitionJudgePanels.map((jp) => jp._id),
		);

		let scores: Doc<"score">[] = [];
		for (const gymnastId of gymnastIdSet) {
			const gymnastScores = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
				.collect();

			const filteredScores = gymnastScores.filter((s) =>
				competitionJudgePanelIds.has(s.judgesPanelId),
			);
			scores = scores.concat(filteredScores);
		}

		return scores;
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

		const competitionJudgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();
		const competitionJudgePanelIds = new Set(
			competitionJudgePanels.map((jp) => jp._id),
		);

		const scores = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q) => q.eq("gymnastId", gymnastId))
			.collect();

		return scores.filter((s) => competitionJudgePanelIds.has(s.judgesPanelId));
	},
});

export const allResultsForExport = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx,
		{ competitionId },
	): Promise<{
		competition: Doc<"competition">;
		isProvisional: boolean;
		isUnpublished: boolean;
		data: Array<{
			category: Doc<"category">;
			athletes: Array<{
				id: Id<"gymnast">;
				firstName: string;
				lastName: string;
				birthYear: string;
				scores: Array<{
					_id: Id<"score">;
					apparatus: string;
					score1: number;
					score2: number;
					average: number;
				}>;
				total: number;
				club: string | null;
				rank: number;
			}>;
		}>;
	}> => {
		await requireAdmin(ctx);
		// 1. Get competition info
		const competition = await ctx.db.get(competitionId);
		if (!competition) throw new Error("Compétition non trouvée");

		// 2. Get all categories
		const categories = await ctx.db.query("category").collect();
		const categoryMap = new Map(categories.map((c) => [c._id, c]));

		// 4. Get all results entries for this competition
		const resultsEntries = await ctx.db
			.query("result")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		// Determine all categories involved in this competition by looking at the turnuses/groups
		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const involvedCategoryIds = new Set<string>();
		for (const turnus of turnuses) {
			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();

			for (const group of groups) {
				for (const gymnastId of group.gymnastsId) {
					const gymnast = await ctx.db.get(gymnastId);
					if (gymnast) {
						involvedCategoryIds.add(String(gymnast.categoryId));
					}
				}
			}
		}

		// Create a map for quick lookup, stringifying the ID for safety
		const resultByCat = new Map(
			resultsEntries.map((re) => [String(re.categoryId), re]),
		);

		// A competition is provisional if any involved category is NOT checked
		const isProvisional =
			involvedCategoryIds.size === 0 ||
			Array.from(involvedCategoryIds).some((catId) => {
				const re = resultByCat.get(catId);
				return !re || !re.checked;
			});

		// A competition is unpublished if it's not provisional but at least one involved category is NOT final
		const isUnpublished =
			!isProvisional &&
			Array.from(involvedCategoryIds).some((catId) => {
				const re = resultByCat.get(catId);
				return !re || !re.final;
			});

		// 5. For each category that has a result entry, get the full data
		const exportData = [];
		const processedCategoryIds = new Set<string>();

		for (const entry of resultsEntries) {
			const entryCatId = String(entry.categoryId);
			if (processedCategoryIds.has(entryCatId)) continue;
			processedCategoryIds.add(entryCatId);

			const category = categoryMap.get(entry.categoryId);
			if (!category) continue;

			const gymnastResults = await getCategoryResultsInternal(
				ctx,
				competitionId,
				entry.categoryId,
			);

			exportData.push({
				category,
				athletes: gymnastResults,
			});
		}

		return {
			competition,
			isProvisional,
			isUnpublished,
			data: exportData,
		};
	},
});
