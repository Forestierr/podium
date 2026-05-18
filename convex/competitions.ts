import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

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
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		const competition = await ctx.db.insert("competition", {
			name: args.name,
			location: args.location,
			startDate: args.startDate,
			endDate: args.endDate,
			region: args.region,
			type: args.type,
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
	handler: async (ctx, { competitionId }) => {
		await requireAdmin(ctx);
		await ctx.db.delete(competitionId);
		return true;
	},
});

// Update competition
export const updateCompetition = mutation({
	args: {
		id: v.id("competition"),
		name: v.string(),
		location: v.string(),
		startDate: v.string(),
		endDate: v.string(),
		region: v.string(),
		type: v.string(),
		bypassTimeCheck: v.optional(v.boolean()),
		closeOnTimeEnd: v.optional(v.boolean()),
		earlyAccessMinutes: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		const { id, ...data } = args;
		const oldComp = await ctx.db.get(id);
		await ctx.db.patch(id, data);

		// If dates have changed, sync judge access and turnus dates
		if (
			oldComp?.endDate !== data.endDate ||
			oldComp?.startDate !== data.startDate
		) {
			const endDate = new Date(`${data.endDate}T00:00:00Z`);
			endDate.setUTCDate(endDate.getUTCDate() + 1);
			endDate.setUTCHours(23, 59, 59, 999);
			const newExpiresAt = endDate.getTime();

			// 1. Update judge access
			const accessEntries = await ctx.db
				.query("judgeCompetitionAccess")
				.filter((q) => q.eq(q.field("competitionId"), id))
				.collect();

			for (const entry of accessEntries) {
				await ctx.db.patch(entry._id, { expiresAt: newExpiresAt });
				const judge = await ctx.db.get(entry.judgeId);
				if (judge && (!judge.expiresAt || judge.expiresAt < newExpiresAt)) {
					await ctx.db.patch(entry.judgeId, { expiresAt: newExpiresAt });
				}
			}

			// 2. Synchronize Turnus dates
			// If the competition's start date moved, we should shift the turnus dates accordingly
			if (oldComp?.startDate !== data.startDate) {
				const oldStartDate = new Date(
					`${oldComp?.startDate}T00:00:00Z`,
				).getTime();
				const newStartDate = new Date(`${data.startDate}T00:00:00Z`).getTime();
				const timeShift = newStartDate - oldStartDate;

				const turnuses = await ctx.db
					.query("turnus")
					.withIndex("by_competition", (q) => q.eq("competitionId", id))
					.collect();

				for (const turnus of turnuses) {
					// We only shift if they have valid numbers
					if (
						typeof turnus.startTime === "number" &&
						typeof turnus.endTime === "number"
					) {
						await ctx.db.patch(turnus._id, {
							startTime: turnus.startTime + timeShift,
							endTime: turnus.endTime + timeShift,
							// Also update the date string if it exists
							date: data.startDate, // For simplicity, we align to the new start date
						});
					}
				}
			}
		}

		return id;
	},
});

// Get all competitions
export const listCompetitions = query({
	args: {},
	handler: async (ctx: QueryCtx) => {
		await requireAdmin(ctx);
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
		await requireAdmin(ctx);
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

// Score validation for all gymnast
export const validateAll = mutation({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		await requireAdmin(ctx);
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const groups: Doc<"group">[] = [];
		for (const t of turnusList) {
			const g = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
				.collect();
			groups.push(...g);
		}

		const gymnastIds = groups.flatMap((g) => g.gymnastsId);

		const scores: Doc<"score">[] = [];
		for (const gid of gymnastIds) {
			const s = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gid))
				.collect();
			scores.push(...s);
		}

		for (const s of scores) {
			await ctx.db.patch(s._id, { validated: true });
		}

		return true;
	},
});

// Gymnast with scores
export const gymnastsWithScores = query({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		await requireAdmin(ctx);
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		const groups: Doc<"group">[] = [];
		for (const t of turnusList) {
			const g = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
				.collect();
			groups.push(...g);
		}

		const gymnastIds = groups.flatMap((g) => g.gymnastsId);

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

		const scores: Doc<"score">[] = [];
		for (const gid of gymnastIds) {
			const s = await ctx.db
				.query("score")
				.withIndex("by_gymnast", (q) => q.eq("gymnastId", gid))
				.collect();
			scores.push(...s);
		}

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
