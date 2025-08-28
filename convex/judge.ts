import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation } from "./_generated/server";

import { getViewerId } from "./auth";

export const createJudge = mutation({
	args: {
		email: v.string(),
		name: v.string(),
	},
	handler: async (ctx, args) => {
		const id = await getViewerId(ctx);
		const judgeId = await ctx.db.insert("users", {
			email: args.email,
			name: args.name,
			role: "judge",
			active: false,
		});
		return judgeId;
	},
});

export const inviteJudge = mutation({
	args: {
		judgeId: v.id("users"),
		competitionId: v.id("competition"), // Corrected from "competitions" to "competition"
		expiresAt: v.number(),
	},
	handler: async (ctx, args) => {
		// First, find all judge panels where the current judge is a member
		const allJudgePanels = await ctx.db.query("judgePanel").collect();

		const relevantJudgePanelIds = allJudgePanels
			.filter((panel) => panel.judgesId.includes(args.judgeId))
			.map((panel) => panel._id);

		if (relevantJudgePanelIds.length === 0) {
			return;
		}

		// Query all turnuses for the competition
		const allCompetitionTurnuses = await ctx.db
			.query("turnus")
			.filter((q) => q.eq(q.field("competitionId"), args.competitionId))
			.collect();

		// Filter the turnuses to find those where any of the judge's relevant panels are participating
		const relevantTurnuses = allCompetitionTurnuses.filter((turnus) =>
			turnus.judgePanelsId.some((panelId) =>
				relevantJudgePanelIds.includes(panelId),
			),
		);

		if (relevantTurnuses.length > 0) {
			// Sort turnuses to find the earliest one
			relevantTurnuses.sort((a, b) => {
				const dateA = new Date(`${a.date}T${a.startTime}:00`).getTime();
				const dateB = new Date(`${b.date}T${b.startTime}:00`).getTime();
				return dateA - dateB;
			});

			const firstTurnus = relevantTurnuses[0];
			if (firstTurnus) {
				const turnusStartTimeMs = new Date(
					`${firstTurnus.date}T${firstTurnus.startTime}:00`,
				).getTime();
				const fifteenMinutesBefore = 15 * 60 * 1000; // 15 minutes in milliseconds
				const allowedSignInAfter = turnusStartTimeMs - fifteenMinutesBefore;

				// Update the judge's user record with the calculated allowedSignInAfter
				const id = await getViewerId(ctx);
				await ctx.db.patch(args.judgeId, {
					invitedBy: id ?? undefined,
					allowedSignInAfter: allowedSignInAfter,
				});
			}
		}
	},
});
