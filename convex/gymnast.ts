import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { getViewerId } from "./auth";
import { requireAdmin } from "./auth_helpers";
import { getCategoryResultsInternal } from "./results";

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
		await requireAdmin(ctx);
		return await ctx.db.insert("gymnast", args);
	},
});

export const listGymnasts = query({
	args: {},
	handler: async (ctx) => {
		const gymnasts = await ctx.db.query("gymnast").collect();

		const results = [];
		for (const g of gymnasts) {
			const club = g.clubId ? await ctx.db.get(g.clubId) : null;
			const category = g.categoryId ? await ctx.db.get(g.categoryId) : null;
			results.push({
				...g,
				clubName: club?.name ?? "Inconnu",
				categoryName: category?.name ?? "Inconnu",
			});
		}
		return results;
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
		await requireAdmin(ctx);
		await ctx.db.patch(id, args);
	},
});

export const deleteGymnast = mutation({
	args: { id: v.id("gymnast") },
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		// 1. Remove from all groups
		const groups = await ctx.db.query("group").collect();
		for (const g of groups) {
			if (g.gymnastsId.includes(args.id)) {
				const updatedGymnasts = g.gymnastsId.filter((id) => id !== args.id);
				await ctx.db.patch(g._id, { gymnastsId: updatedGymnasts });
			}
		}

		// 2. Delete all scores for this gymnast
		const scores = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q) => q.eq("gymnastId", args.id))
			.collect();
		for (const s of scores) {
			await ctx.db.delete(s._id);
		}

		// 3. Delete all participant entries
		const participants = await ctx.db
			.query("participant")
			.filter((q) => q.eq(q.field("gymnastId"), args.id))
			.collect();
		for (const p of participants) {
			await ctx.db.delete(p._id);
		}

		// 4. Finally delete the gymnast
		await ctx.db.delete(args.id);
	},
});

// Club helpers
export const listClubs = query({
	handler: async (ctx) => {
		return await ctx.db.query("club").collect();
	},
});

export const addGymnastToCompetition = mutation({
	args: {
		gymnastId: v.id("gymnast"),
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const gymnast = await ctx.db.get(args.gymnastId);
		if (!gymnast) throw new Error("Gymnast not found");

		// Find or create clubCompetition
		let clubComp = await ctx.db
			.query("clubCompetition")
			.filter((q) =>
				q.and(
					q.eq(q.field("clubId"), gymnast.clubId),
					q.eq(q.field("competitionId"), args.competitionId),
				),
			)
			.first();

		if (!clubComp) {
			const clubCompId = await ctx.db.insert("clubCompetition", {
				clubId: gymnast.clubId,
				competitionId: args.competitionId,
			});
			clubComp = await ctx.db.get(clubCompId);
		}

		if (!clubComp) throw new Error("Failed to find or create clubCompetition");

		// Check if already a participant
		const existingParticipant = await ctx.db
			.query("participant")
			.filter((q) =>
				q.and(
					q.eq(q.field("gymnastId"), args.gymnastId),
					q.eq(q.field("clubCompetitionId"), clubComp._id),
				),
			)
			.first();

		if (!existingParticipant) {
			await ctx.db.insert("participant", {
				gymnastId: args.gymnastId,
				clubCompetitionId: clubComp._id,
			});
		}
	},
});

export const removeGymnastFromCompetition = mutation({
	args: {
		gymnastId: v.id("gymnast"),
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		// 1. Remove from participant table
		const clubCompetitions = await ctx.db
			.query("clubCompetition")
			.filter((q) => q.eq(q.field("competitionId"), args.competitionId))
			.collect();

		const clubCompIds = clubCompetitions.map((cc) => cc._id);

		const participants = await ctx.db
			.query("participant")
			.filter((q) => q.eq(q.field("gymnastId"), args.gymnastId))
			.collect();

		for (const p of participants) {
			if (clubCompIds.includes(p.clubCompetitionId)) {
				await ctx.db.delete(p._id);
			}
		}

		// 2. Remove from groups in this competition
		const turnuses = await ctx.db
			.query("turnus")
			.filter((q) => q.eq(q.field("competitionId"), args.competitionId))
			.collect();

		for (const t of turnuses) {
			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
				.collect();

			for (const g of groups) {
				if (g.gymnastsId.includes(args.gymnastId)) {
					const updatedGymnasts = g.gymnastsId.filter(
						(id) => id !== args.gymnastId,
					);
					await ctx.db.patch(g._id, { gymnastsId: updatedGymnasts });
				}
			}
		}
	},
});

export const getGymnastDetails = query({
	args: { gymnastId: v.id("gymnast") },
	handler: async (ctx, args) => {
		const gymnast = await ctx.db.get(args.gymnastId);
		if (!gymnast) return null;

		const viewerId = await getViewerId(ctx);
		const viewer = viewerId ? await ctx.db.get(viewerId) : null;
		const isViewerAdmin = viewer?.role === "admin";

		const club = await ctx.db.get(gymnast.clubId);
		const category = await ctx.db.get(gymnast.categoryId);

		const scores = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q) => q.eq("gymnastId", args.gymnastId))
			.collect();

		const scoresWithDetails = [];
		const competitionIds = new Set<Id<"competition">>();

		for (const s of scores) {
			const panel = await ctx.db.get(s.judgesPanelId);
			if (!panel) continue;

			const competition = await ctx.db.get(panel.competitionId);
			if (!competition) continue;

			competitionIds.add(competition._id);

			scoresWithDetails.push({
				...s,
				apparatus: panel.apparatus,
				competitionName: competition.name,
				competitionDate: competition.startDate,
				competitionId: competition._id,
			});
		}

		const competitionStats = [];
		for (const compId of competitionIds) {
			// Check if results are final for this category and competition
			const resultStatus = await ctx.db
				.query("result")
				.withIndex("by_competition_and_category", (q) =>
					q.eq("competitionId", compId).eq("categoryId", gymnast.categoryId),
				)
				.unique();

			if (isViewerAdmin || resultStatus?.final) {
				const results = await getCategoryResultsInternal(
					ctx,
					compId,
					gymnast.categoryId,
				);
				const myResult = results.find((r) => r._id === args.gymnastId);
				if (myResult) {
					competitionStats.push({
						competitionId: compId,
						rank: myResult.rank,
						total: myResult.total,
					});
				}
			}
		}

		return {
			...gymnast,
			clubName: club?.name ?? "Inconnu",
			categoryName: category?.name ?? "Inconnu",
			scores: scoresWithDetails,
			competitionStats,
		};
	},
});
