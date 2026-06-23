import { v } from "convex/values";
import { checkTolerance } from "../src/lib/score";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { logAction } from "./audit_logger";
import { getViewerId } from "./auth";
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
		const userId = await getViewerId(ctx);
		if (!userId) throw new Error("Unauthorized");

		const judgePanel = await ctx.db.get(judgesPanelId);
		const gymnast = await ctx.db.get(gymnastId);
		if (!judgePanel || !gymnast) throw new Error("Invalid panel or gymnast");

		const category = await ctx.db.get(gymnast.categoryId);
		if (!category) throw new Error("Invalid category");

		const isST = judgePanel.apparatus === "ST";
		const isAverageVault =
			isST && (category.name.includes("6") || category.name.includes("7"));

		// Server-side validation
		if (!isST) {
			if (!checkTolerance(score1, score2)) {
				throw new Error("Écart de notes trop important (hors tolérance)");
			}
		}

		const existingScore = await ctx.db
			.query("score")
			.filter((q) =>
				q.and(
					q.eq(q.field("gymnastId"), gymnastId),
					q.eq(q.field("judgesPanelId"), judgesPanelId),
				),
			)
			.first();

		let average = 0;
		if (isST) {
			if (isAverageVault) {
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
				const rawAverage = count > 0 ? sum / count : 0;
				average = Math.round(rawAverage * 100) / 100;
			} else {
				average = Math.max(score1 || 0, score2 || 0);
			}
		} else {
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
			const rawAverage = count > 0 ? sum / count : 0;
			average = Math.round(rawAverage * 100) / 100;
		}

		let scoreId: Id<"score">;
		let action = "";
		let details = "";

		if (existingScore) {
			action = "UPDATE_SCORE";
			details = `Old: ${existingScore.score1}/${existingScore.score2} (${existingScore.average}) -> New: ${score1}/${score2} (${average})`;
			await ctx.db.patch(existingScore._id, {
				score1,
				score2,
				average,
			});
			scoreId = existingScore._id;
		} else {
			action = "CREATE_SCORE";
			details = `Initial: ${score1}/${score2} (${average})`;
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
		const allTurnus = await ctx.db.query("turnus").collect();
		const relatedTurnus = allTurnus.find((t) =>
			t.judgePanelsId.includes(judgesPanelId),
		);

		await logAction(ctx, {
			action,
			entityId: String(scoreId),
			entityType: "score",
			userId,
			details,
			competitionId: relatedTurnus?.competitionId,
		});

		if (relatedTurnus) {
			await internalRotateIfComplete(ctx, relatedTurnus._id);
		}

		return scoreId;
	},
});
