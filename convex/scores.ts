import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";

export const getScoreForGymnastAndPanel = query({
	args: {
		gymnastId: v.id("gymnast"),
		judgesPanelId: v.id("judgePanel"),
	},
	handler: async (ctx, { gymnastId, judgesPanelId }) => {
		const score = await ctx.db
			.query("score")
			.filter((q) =>
				q.and(
					q.eq(q.field("gymnastId"), gymnastId),
					q.eq(q.field("judgesPanelId"), judgesPanelId),
				),
			)
			.first();
		return score;
	},
});

export const getScoresForPanel = query({
	args: {
		judgesPanelId: v.id("judgePanel"),
	},
	handler: async (ctx, { judgesPanelId }) => {
		const scores = await ctx.db
			.query("score")
			.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", judgesPanelId))
			.collect();
		return scores;
	},
});

export const upsertGymnastScore = mutation({
	args: {
		gymnastId: v.id("gymnast"),
		judgesPanelId: v.id("judgePanel"),
		score1: v.number(),
		score2: v.number(),
	},
	handler: async (ctx, { gymnastId, judgesPanelId, score1, score2 }) => {
		const existingScore = await ctx.db
			.query("score")
			.filter((q) =>
				q.and(
					q.eq(q.field("gymnastId"), gymnastId),
					q.eq(q.field("judgesPanelId"), judgesPanelId),
				),
			)
			.first();

		// Calculate average: Only include scores greater than 0 in the average calculation.
		let sum = 0;
		let count = 0;
		if (score1 > 0) {
			sum += score1;
			count++;
		}
		if (score2 > 0) {
			sum += score2;
			count++;
		}
		const average = count > 0 ? sum / count : 0;

		if (existingScore) {
			await ctx.db.patch(existingScore._id, {
				score1,
				score2,
				average,
			});
			return existingScore._id;
		}

		const newScoreId = await ctx.db.insert("score", {
			gymnastId,
			judgesPanelId,
			score1,
			score2,
			average,
			validated: false,
		});
		return newScoreId;
	},
});
