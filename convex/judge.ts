import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, mutation, query } from "./_generated/server";

import { getViewerId } from "./auth";
import { requireAdmin } from "./auth_helpers";

export const createJudge = mutation({
	args: {
		email: v.string(),
		name: v.string(),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const judgeId = await ctx.db.insert("users", {
			email: args.email,
			name: args.name,
			role: "judge",
			invitedBy: undefined,
		});
		return judgeId;
	},
});

export const updateJudge = mutation({
	args: {
		id: v.id("users"),
		name: v.optional(v.string()),
		email: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
	},
});

export const deleteJudge = mutation({
	args: { id: v.id("users") },
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		// 1. Remove from all judge panels
		const panels = await ctx.db.query("judgePanel").collect();
		for (const panel of panels) {
			if (panel.judgesId.includes(args.id)) {
				const updatedJudgesId = panel.judgesId.filter((j) => j !== args.id);
				await ctx.db.patch(panel._id, { judgesId: updatedJudgesId });
			}
		}

		// 2. Remove competition access entries
		const accessEntries = await ctx.db
			.query("judgeCompetitionAccess")
			.filter((q) => q.eq(q.field("judgeId"), args.id))
			.collect();
		for (const entry of accessEntries) {
			await ctx.db.delete(entry._id);
		}

		// 3. Finally delete the user
		await ctx.db.delete(args.id);
	},
});

export const getVerificationToken = query({
	args: { identifier: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query("verificationTokens")
			.withIndex("identifierToken", (q) => q.eq("identifier", args.identifier))
			.first();
	},
});

export const createJudgePanel = mutation({
	args: {
		apparatus: v.string(),
		judgesId: v.array(v.id("users")),
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const judgeId = await ctx.db.insert("judgePanel", {
			apparatus: args.apparatus,
			judgesId: args.judgesId,
			competitionId: args.competitionId,
		});
		return judgeId;
	},
});

export const updateJudgePanel = mutation({
	args: {
		id: v.id("judgePanel"),
		apparatus: v.optional(v.string()),
		judgesId: v.optional(v.array(v.id("users"))),
		competitionId: v.optional(v.id("competition")),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
	},
});

export const deleteJudgePanel = mutation({
	args: { id: v.id("judgePanel") },
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		const panel = await ctx.db.get(args.id);
		if (!panel) return;

		// 1. Remove references from turnuses
		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", panel.competitionId),
			)
			.collect();

		for (const turnus of turnuses) {
			if (turnus.judgePanelsId.includes(args.id)) {
				const updatedPanelIds = turnus.judgePanelsId.filter(
					(panelId) => panelId !== args.id,
				);
				await ctx.db.patch(turnus._id, { judgePanelsId: updatedPanelIds });
			}
		}

		// 2. Delete all scores associated with this panel
		const scores = await ctx.db
			.query("score")
			.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", args.id))
			.collect();
		for (const score of scores) {
			await ctx.db.delete(score._id);
		}

		// 3. Finally, delete the judge panel itself
		await ctx.db.delete(args.id);
	},
});

export const listJudge = query({
	args: {
		ignoreJudgeIds: v.array(v.id("users")),
	},
	handler: async (ctx: QueryCtx, args) => {
		await requireAdmin(ctx);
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
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (ctx: QueryCtx, args) => {
		await requireAdmin(ctx);
		const judgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", args.competitionId),
			)
			.collect();
		return judgePanels;
	},
});

export const listGymnastsForCompetition = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (ctx: QueryCtx, args) => {
		await requireAdmin(ctx);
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

export const getAssignedPanelsForJudge = query({
	args: {
		judgeId: v.id("users"),
		competitionId: v.id("competition"),
		currentTime: v.optional(v.number()),
	},
	handler: async (
		ctx,
		{ judgeId, competitionId, currentTime: providedTime },
	) => {
		const currentTime = providedTime ?? new Date().getTime();

		// Fetch competition info to check for bypass
		const competition = await ctx.db.get(competitionId);
		const bypass = competition?.bypassTimeCheck ?? false;

		// Find all turnus entries for this competition
		const allTurnus = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (t) => t.eq("competitionId", competitionId))
			.collect();

		const assignments = [];

		for (const turnus of allTurnus) {
			const earlyAccessMs = (competition?.earlyAccessMinutes ?? 0) * 60 * 1000;
			const isStartActive = currentTime >= turnus.startTime - earlyAccessMs;

			const shouldCloseOnTime = competition?.closeOnTimeEnd ?? true;
			const isEndActive = !shouldCloseOnTime || currentTime <= turnus.endTime;

			const isTimeActive = isStartActive && isEndActive;

			for (const panelId of turnus.judgePanelsId) {
				const judgePanel = await ctx.db.get(panelId);
				const isJudgeInPanel = judgePanel?.judgesId.includes(judgeId);

				if (isJudgeInPanel) {
					assignments.push({
						panel: judgePanel,
						turnus: turnus,
						isActive: isTimeActive || bypass,
					});
				}
			}
		}

		return assignments;
	},
});

export const getAssignedJudgesForCompetition = query({
	args: {
		competitionId: v.id("competition"),
		alreadyInvited: v.boolean(),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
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
					// Get competition-specific access code
					const access = await ctx.db
						.query("judgeCompetitionAccess")
						.withIndex("by_judge_competition", (q) =>
							q.eq("judgeId", judgeId).eq("competitionId", args.competitionId),
						)
						.first();

					// Find which apparatus(es) this judge is assigned to in this competition
					const judgeApparatuses = new Set<string>();
					for (const turnus of competitionTurnuses) {
						for (const panelId of turnus.judgePanelsId) {
							const panel = await ctx.db.get(panelId);
							if (panel?.judgesId.includes(judgeId)) {
								judgeApparatuses.add(panel.apparatus);
							}
						}
					}

					assignedJudges.push({
						...judge,
						active: activeJudgeIds.has(judgeId),
						accessCode: access?.code,
						apparatus: Array.from(judgeApparatuses).join(", "),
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
		await requireAdmin(ctx);
		const id = await getViewerId(ctx);

		// Fetch the competition to get its endDate
		const competition = await ctx.db.get(args.competitionId);
		if (!competition) {
			throw new Error("Competition not found.");
		}

		// Calculate expiresAt: midnight of the day after the competition's endDate
		const endDate = new Date(`${competition.endDate}T00:00:00Z`);
		// Add 1 day and set to midnight UTC
		endDate.setUTCDate(endDate.getUTCDate() + 1);
		endDate.setUTCHours(23, 59, 59, 999);
		const expiresAtTimestamp = endDate.getTime();

		await ctx.db.patch(args.judgeId, {
			invitedBy: id ?? undefined,
			expiresAt: expiresAtTimestamp,
		});

		// Also generate an access code for this competition if none exists
		const existingAccess = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_judge_competition", (q) =>
				q.eq("judgeId", args.judgeId).eq("competitionId", args.competitionId),
			)
			.first();

		if (!existingAccess) {
			const code = Math.random().toString(36).substring(2, 10).toUpperCase();
			await ctx.db.insert("judgeCompetitionAccess", {
				judgeId: args.judgeId,
				competitionId: args.competitionId,
				code,
				expiresAt: expiresAtTimestamp,
			});
		}
	},
});

export const listJudgesWithAssignmentStatus = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const allJudges = await ctx.db
			.query("users")
			.filter((u) => u.eq(u.field("role"), "judge"))
			.collect();

		const turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) =>
				q.eq("competitionId", args.competitionId),
			)
			.collect();

		const judgePanels = await ctx.db.query("judgePanel").collect();

		const judgesWithAssignments = [];

		for (const judge of allJudges) {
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

			// Get competition-specific access code
			const access = await ctx.db
				.query("judgeCompetitionAccess")
				.withIndex("by_judge_competition", (q) =>
					q.eq("judgeId", judge._id).eq("competitionId", args.competitionId),
				)
				.first();

			judgesWithAssignments.push({
				...judge,
				assignments,
				accessCode: access?.code,
				inCompetition:
					assignments.length > 0 ||
					(judge.expiresAt !== undefined && judge.invitedBy !== undefined),
			});
		}

		return judgesWithAssignments;
	},
});

export const assignJudgeToPanel = mutation({
	args: {
		judgeId: v.id("users"),
		panelId: v.id("judgePanel"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const panel = await ctx.db.get(args.panelId);
		if (!panel) throw new Error("Panel not found");

		if (!panel.judgesId.includes(args.judgeId)) {
			await ctx.db.patch(args.panelId, {
				judgesId: [...panel.judgesId, args.judgeId],
			});
		}
	},
});

export const generateJudgeAccessCode = mutation({
	args: {
		judgeId: v.id("users"),
		competitionId: v.optional(v.id("competition")),
		expiresAt: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const code = Math.random().toString(36).substring(2, 10).toUpperCase();
		let expiration = args.expiresAt;

		if (args.competitionId) {
			const compId = args.competitionId;
			// If expiresAt not provided, fetch it from competition
			if (!expiration) {
				const competition = await ctx.db.get(compId);
				if (competition) {
					const endDate = new Date(`${competition.endDate}T00:00:00Z`);
					endDate.setUTCDate(endDate.getUTCDate() + 1);
					endDate.setUTCHours(23, 59, 59, 999);
					expiration = endDate.getTime();
				}
			}

			const existing = await ctx.db
				.query("judgeCompetitionAccess")
				.withIndex("by_judge_competition", (q) =>
					q.eq("judgeId", args.judgeId).eq("competitionId", compId),
				)
				.first();

			if (existing) {
				await ctx.db.patch(existing._id, {
					code,
					expiresAt: expiration,
				});
			} else {
				await ctx.db.insert("judgeCompetitionAccess", {
					judgeId: args.judgeId,
					competitionId: compId,
					code,
					expiresAt: expiration,
				});
			}
		} else {
			// Global access code (fallback)
			await ctx.db.patch(args.judgeId, {
				accessCode: code,
				accessCodeExpiresAt: expiration,
			});
		}

		return code;
	},
});

export const checkRateLimit = query({
	args: { key: v.string() },
	handler: async (ctx, args) => {
		const limit = await ctx.db
			.query("rateLimits")
			.withIndex("by_key", (q) => q.eq("key", args.key))
			.unique();

		const now = Date.now();
		const MAX_ATTEMPTS = 5;
		const LOCKOUT_MS = 60000; // 1 minute lockout after max attempts

		if (limit) {
			// Check if currently locked out
			if (
				limit.attempts >= MAX_ATTEMPTS &&
				now - limit.lastAttempt < LOCKOUT_MS
			) {
				const remaining = Math.ceil(
					(LOCKOUT_MS - (now - limit.lastAttempt)) / 1000,
				);
				throw new Error(
					`Trop de tentatives. Réessayez dans ${remaining} secondes.`,
				);
			}
		}
		return true;
	},
});

export const incrementRateLimit = mutation({
	args: { key: v.string() },
	handler: async (ctx, args) => {
		const limit = await ctx.db
			.query("rateLimits")
			.withIndex("by_key", (q) => q.eq("key", args.key))
			.unique();

		const now = Date.now();
		const COOLDOWN_MS = 2000;
		const LOCKOUT_MS = 60000;

		if (limit) {
			// Reset attempts if lockout period passed
			const newAttempts =
				now - limit.lastAttempt > LOCKOUT_MS ? 1 : limit.attempts + 1;

			await ctx.db.patch(limit._id, {
				attempts: newAttempts,
				lastAttempt: now,
			});
		} else {
			await ctx.db.insert("rateLimits", {
				key: args.key,
				attempts: 1,
				lastAttempt: now,
			});
		}
	},
});

export const resetRateLimit = mutation({
	args: { key: v.string() },
	handler: async (ctx, args) => {
		const limit = await ctx.db
			.query("rateLimits")
			.withIndex("by_key", (q) => q.eq("key", args.key))
			.unique();

		if (limit) {
			await ctx.db.delete(limit._id);
		}
	},
});

export const getJudgeByAccessCode = query({
	args: { accessCode: v.string() },
	handler: async (ctx, args) => {
		// 1. Check competition-specific codes first
		const access = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_code", (q) => q.eq("code", args.accessCode))
			.first();

		if (access) {
			const judge = await ctx.db.get(access.judgeId);
			if (!judge || judge.role !== "judge") return null;

			const now = new Date().getTime();
			if (access.expiresAt && access.expiresAt < now) {
				return null;
			}

			return {
				...judge,
				competitionId: access.competitionId,
				expiresAt: access.expiresAt ?? judge.expiresAt,
			};
		}

		// 2. Check global codes (fallback)
		const judge = await ctx.db
			.query("users")
			.withIndex("accessCode", (q) => q.eq("accessCode", args.accessCode))
			.first();

		if (!judge || judge.role !== "judge") return null;

		if (
			judge.accessCodeExpiresAt &&
			judge.accessCodeExpiresAt < new Date().getTime()
		) {
			return null;
		}

		return {
			...judge,
			competitionId: undefined,
		};
	},
});

export const getJudgeAccessInfo = query({
	args: { accessCode: v.string() },
	handler: async (ctx, args) => {
		// 1. Check competition-specific codes first
		const access = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_code", (q) => q.eq("code", args.accessCode))
			.first();

		if (access) {
			return {
				competitionId: access.competitionId,
				judgeId: access.judgeId,
			};
		}

		// 2. Check global codes (fallback)
		const judge = await ctx.db
			.query("users")
			.withIndex("accessCode", (q) => q.eq("accessCode", args.accessCode))
			.first();

		if (judge) {
			return {
				competitionId: undefined,
				judgeId: judge._id,
			};
		}

		return null;
	},
});

export const unassignJudgeFromPanel = mutation({
	args: {
		judgeId: v.id("users"),
		panelId: v.id("judgePanel"),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const panel = await ctx.db.get(args.panelId);
		if (!panel) throw new Error("Panel not found");

		await ctx.db.patch(args.panelId, {
			judgesId: panel.judgesId.filter((id) => id !== args.judgeId),
		});
	},
});

export const verifyJudgeCode = mutation({
	args: {
		accessCode: v.string(),
		fingerprint: v.string(),
	},
	handler: async (ctx, args) => {
		const key = args.fingerprint;
		const now = Date.now();
		const MAX_ATTEMPTS = 5;
		const LOCKOUT_MS = 60000;

		// 1. Check Rate Limit
		const limit = await ctx.db
			.query("rateLimits")
			.withIndex("by_key", (q) => q.eq("key", key))
			.unique();

		if (limit) {
			if (
				limit.attempts >= MAX_ATTEMPTS &&
				now - limit.lastAttempt < LOCKOUT_MS
			) {
				const remaining = Math.ceil(
					(LOCKOUT_MS - (now - limit.lastAttempt)) / 1000,
				);
				throw new Error(
					`Trop de tentatives. Réessayez dans ${remaining} secondes.`,
				);
			}
		}

		// 2. Verify Code
		// (Logic copied from getJudgeByAccessCode)
		const access = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_code", (q) => q.eq("code", args.accessCode))
			.first();

		let judge = null;
		let competitionId = undefined;
		let expiresAt = undefined;

		if (access) {
			const j = await ctx.db.get(access.judgeId);
			if (j && j.role === "judge") {
				const exp = access.expiresAt && access.expiresAt < now;
				if (!exp) {
					judge = j;
					competitionId = access.competitionId;
					expiresAt = access.expiresAt ?? j.expiresAt;
				}
			}
		} else {
			const j = await ctx.db
				.query("users")
				.withIndex("accessCode", (q) => q.eq("accessCode", args.accessCode))
				.first();

			if (j && j.role === "judge") {
				const exp = j.accessCodeExpiresAt && j.accessCodeExpiresAt < now;
				if (!exp) {
					judge = j;
				}
			}
		}

		if (!judge) {
			// Increment rate limit on failure
			if (limit) {
				const newAttempts =
					now - limit.lastAttempt > LOCKOUT_MS ? 1 : limit.attempts + 1;
				await ctx.db.patch(limit._id, {
					attempts: newAttempts,
					lastAttempt: now,
				});
			} else {
				await ctx.db.insert("rateLimits", {
					key,
					attempts: 1,
					lastAttempt: now,
				});
			}
			return null;
		}

		// 3. Reset rate limit on success
		if (limit) {
			await ctx.db.delete(limit._id);
		}

		return {
			...judge,
			competitionId,
			expiresAt,
		};
	},
});
