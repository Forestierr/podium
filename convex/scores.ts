import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { requireJudge } from "./auth_helpers";
import { internalRotateIfComplete } from "./turnus";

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
		await requireJudge(ctx);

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

		let scoreId: Id<"score">;
		if (existingScore) {
			await ctx.db.patch(existingScore._id, {
				score1,
				score2,
				average,
			});
			scoreId = existingScore._id;
		} else {
			scoreId = await ctx.db.insert("score", {
				gymnastId,
				judgesPanelId,
				score1,
				score2,
				average,
				validated: false,
			});
		}

		// Check for auto-rotation
		// Find turnus by checking if judgesPanelId is in judgePanelsId array
		const allTurnus = await ctx.db.query("turnus").collect();
		const relatedTurnus = allTurnus.find((t) =>
			t.judgePanelsId.includes(judgesPanelId),
		);

		if (relatedTurnus) {
			await internalRotateIfComplete(ctx, relatedTurnus._id);
		}

		return scoreId;
	},
});
