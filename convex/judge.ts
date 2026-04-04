import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

import { getViewerId } from "./auth";

export const createJudge = mutation({
	args: {
		email: v.string(),
		name: v.string(),
	},
	handler: async (ctx, args) => {
		const judgeId = await ctx.db.insert("users", {
			email: args.email,
			name: args.name,
			role: "judge",
			invitedBy: undefined,
		});
		return judgeId;
	},
});

export const createJudgePanel = mutation({
	args: {
		apparatus: v.string(),
		judgesId: v.array(v.id("users")),
	},
	handler: async (ctx, args) => {
		const judgeId = await ctx.db.insert("judgePanel", {
			apparatus: args.apparatus,
			judgesId: args.judgesId,
		});
		return judgeId;
	},
});

export const updateJudgePanel = mutation({
	args: {
		id: v.id("judgePanel"),
		apparatus: v.optional(v.string()),
		judgesId: v.optional(v.array(v.id("users"))),
	},
	handler: async (ctx, args) => {
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
	},
});

export const deleteJudgePanel = mutation({
	args: { id: v.id("judgePanel") },
	handler: async (ctx, args) => {
		const turnuses = await ctx.db.query("turnus").collect();

		// Remove the reference from each turnus
		for (const turnus of turnuses) {
			if (turnus.judgePanelsId.includes(args.id)) {
				const updatedPanelIds = turnus.judgePanelsId.filter(
					(panelId) => panelId !== args.id,
				);
				await ctx.db.patch(turnus._id, { judgePanelsId: updatedPanelIds });
			}
		}

		// Finally, delete the judge panel itself
		await ctx.db.delete(args.id);
	},
});

export const listJudge = query({
	args: {
		ignoreJudgeIds: v.array(v.id("users")),
	},
	handler: async (ctx: QueryCtx, args) => {
		const allJudges = await ctx.db
			.query("users")
			.filter((u) => u.eq(u.field("role"), "judge"))
			.collect();

		const filteredResults = allJudges.filter(
			(judge) => !args.ignoreJudgeIds.includes(judge._id),
		);
		return filteredResults;
	},
});

export const listJudgePanels = query({
	args: {},
	handler: async (ctx: QueryCtx, args) => {
		const judgePanels = await ctx.db.query("judgePanel").collect();
		return judgePanels;
	},
});

export const listGymnasts = query({
	args: {},
	handler: async (ctx: QueryCtx, args) => {
		const judgePanels = await ctx.db.query("gymnast").collect();
		return judgePanels;
	},
});

export const listGymnastsForCompetition = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (ctx: QueryCtx, args) => {
		// Get all clubCompetitions for this competition
		const clubCompetitions = await ctx.db
			.query("clubCompetition")
			.filter((q) => q.eq(q.field("competitionId"), args.competitionId))
			.collect();

		const clubCompIds = clubCompetitions.map((cc) => cc._id);

		// Get all participants for these clubCompetitions
		const participants = await ctx.db.query("participant").collect();
		const competitionParticipants = participants.filter((p) =>
			clubCompIds.includes(p.clubCompetitionId),
		);
		const participantGymnastIds = competitionParticipants.map(
			(p) => p.gymnastId,
		);

		// Also get gymnasts in groups (existing logic)
		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", args.competitionId),
			)
			.collect();

		let groupList: Doc<"group">[] = [];
		for (const turnus of turnusList) {
			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groupList = groupList.concat(groups);
		}

		const groupGymnastIds = groupList.flatMap((group) => group.gymnastsId);

		// Combine all gymnast IDs
		const allGymnastIdsInComp = Array.from(
			new Set([...participantGymnastIds, ...groupGymnastIds]),
		);

		const gymnasts = await ctx.db.query("gymnast").collect();
		const gymnastsInCompetition = gymnasts.filter((g) =>
			allGymnastIdsInComp.includes(g._id),
		);

		const categories = await ctx.db.query("category").collect();
		const clubs = await ctx.db.query("club").collect();

		return gymnastsInCompetition.map((g) => {
			const cat = categories.find((c) => c._id === g.categoryId);
			const club = clubs.find((c) => c._id === g.clubId);
			return {
				...g,
				category: cat ? cat.name : "Unknown",
				club: club ? club.name : "Unknown",
			};
		});
	},
});

export const getCurrentPanelForJudge = query({
	args: {
		judgeId: v.id("users"),
		competitionId: v.id("competition"),
	},
	handler: async (ctx, { judgeId, competitionId }) => {
		const currentTime = new Date().getTime();

		// Find all turnus entries that *could* be active at the given time
		const potentialTurnus = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (t) => t.eq("competitionId", competitionId))
			.filter((t) => t.lte(t.field("startTime"), currentTime))
			.collect();

		let currentPanel: Doc<"judgePanel"> | null = null;
		let currentTurnus: Doc<"turnus"> | null = null;

		for (const turnus of potentialTurnus) {
			// Further filter these potential turnus entries to ensure they also
			// end after or at currentTime
			if (currentTime <= turnus.endTime) {
				// For the active turnus, iterate through its judgePanelsId
				for (const panelId of turnus.judgePanelsId) {
					const judgePanel = await ctx.db.get(panelId);

					if (judgePanel?.judgesId.includes(judgeId)) {
						currentPanel = judgePanel;
						currentTurnus = turnus;
						break;
					}
				}
			}
		}

		return { panelId: currentPanel, turnus: currentTurnus };
	},
});

export const getAssignedJudgesForCompetition = query({
	args: {
		competitionId: v.id("competition"),
		alreadyInvited: v.boolean(),
	},
	handler: async (ctx, args) => {
		const now = new Date().getTime();

		// Find all turnuses for the given competition
		const competitionTurnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", args.competitionId),
			)
			.collect();

		const assignedJudgeIds = new Set<Id<"users">>();
		const activeJudgeIds = new Set<Id<"users">>();
		// For each turnus, determine if it is active and collect all judge IDs
		for (const turnus of competitionTurnuses) {
			const isTurnusActive =
				!Number.isNaN(turnus.startTime) &&
				!Number.isNaN(turnus.endTime) &&
				now >= turnus.startTime &&
				now <= turnus.endTime;

			for (const panelId of turnus.judgePanelsId) {
				const judgePanel = await ctx.db.get(panelId);
				if (judgePanel) {
					for (const judgeId of judgePanel.judgesId) {
						assignedJudgeIds.add(judgeId);
						if (isTurnusActive) {
							activeJudgeIds.add(judgeId);
						}
					}
				}
			}
		}

		// Fetch the full user objects for the collected judge IDs
		const assignedJudges = [];
		for (const judgeId of assignedJudgeIds) {
			const judge = await ctx.db.get(judgeId);
			if (judge) {
				const invited = judge.invitedBy !== undefined;
				if (invited === args.alreadyInvited) {
					assignedJudges.push({
						...judge,
						active: activeJudgeIds.has(judgeId),
					});
				}
			}
		}

		return assignedJudges;
	},
});

export const inviteJudge = mutation({
	args: {
		judgeId: v.id("users"),
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		const id = await getViewerId(ctx);

		// Fetch the competition to get its endDate
		const competition = await ctx.db.get(args.competitionId);
		if (!competition) {
			throw new Error("Competition not found.");
		}

		// Calculate expiresAt: midnight of the day after the competition's endDate
		const endDate = new Date(`${competition.endDate}T00:00:00Z`);
		endDate.setUTCHours(21, 0, 0, 0);
		const expiresAtTimestamp = endDate.getTime();

		await ctx.db.patch(args.judgeId, {
			invitedBy: id ?? undefined,
			expiresAt: expiresAtTimestamp,
		});
	},
});

export const listJudgesWithAssignmentStatus = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		const allJudges = await ctx.db
			.query("users")
			.filter((u) => u.eq(u.field("role"), "judge"))
			.collect();

		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", args.competitionId))
			.collect();

		const judgePanels = await ctx.db.query("judgePanel").collect();

		return allJudges.map((judge) => {
			const assignments = [];
			for (const turnus of turnuses) {
				for (const panelId of turnus.judgePanelsId) {
					const panel = judgePanels.find((p) => p._id === panelId);
					if (panel?.judgesId.includes(judge._id)) {
						assignments.push({
							turnusId: turnus._id,
							turnusDate: turnus.date,
							turnusSide: turnus.side,
							panelId: panel._id,
							apparatus: panel.apparatus,
						});
					}
				}
			}

			return {
				...judge,
				assignments,
				inCompetition: assignments.length > 0 || (judge.expiresAt !== undefined && judge.invitedBy !== undefined),
			};
		});
	},
});

export const assignJudgeToPanel = mutation({
	args: {
		judgeId: v.id("users"),
		panelId: v.id("judgePanel"),
	},
	handler: async (ctx, args) => {
		const panel = await ctx.db.get(args.panelId);
		if (!panel) throw new Error("Panel not found");

		if (!panel.judgesId.includes(args.judgeId)) {
			await ctx.db.patch(args.panelId, {
				judgesId: [...panel.judgesId, args.judgeId],
			});
		}
	},
});

export const unassignJudgeFromPanel = mutation({
	args: {
		judgeId: v.id("users"),
		panelId: v.id("judgePanel"),
	},
	handler: async (ctx, args) => {
		const panel = await ctx.db.get(args.panelId);
		if (!panel) throw new Error("Panel not found");

		await ctx.db.patch(args.panelId, {
			judgesId: panel.judgesId.filter((id) => id !== args.judgeId),
		});
	},
});
