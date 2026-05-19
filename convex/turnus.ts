import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import {
	type MutationCtx,
	type QueryCtx,
	mutation,
	query,
} from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

// Create a turnus
export const createTurnus = mutation({
	args: {
		date: v.string(),
		startTime: v.number(),
		endTime: v.number(),
		side: v.string(),
		competitionId: v.id("competition"),
		judgePanelsId: v.array(v.id("judgePanel")),
	},
	handler: async (
		ctx,
		{
			date,
			startTime,
			endTime,
			side,
			competitionId,
			judgePanelsId,
		}: {
			date: string;
			startTime: number;
			endTime: number;
			side: string;
			competitionId: Id<"competition">;
			judgePanelsId: Id<"judgePanel">[];
		},
	) => {
		await requireAdmin(ctx);
		const turnus = await ctx.db.insert("turnus", {
			date,
			startTime,
			endTime,
			side,
			competitionId,
			judgePanelsId,
		});
		return turnus;
	},
});

// Delete a turnus
export const deleteTurnus = mutation({
	args: {
		turnusId: v.id("turnus"),
	},
	handler: async (ctx, { turnusId }: { turnusId: Id<"turnus"> }) => {
		await requireAdmin(ctx);
		await ctx.db.delete(turnusId);
	},
});

export const updateTurnus = mutation({
	args: {
		id: v.id("turnus"),
		date: v.optional(v.string()),
		startTime: v.optional(v.number()),
		endTime: v.optional(v.number()),
		side: v.optional(v.string()),
		judgePanelsId: v.optional(v.array(v.id("judgePanel"))),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
		const { id, ...rest } = args;
		await ctx.db.patch(id, rest);
	},
});

// List turnus for a competition
export const listTurnus = query({
	args: {
		competitionId: v.id("competition"),
	},
	handler: async (
		ctx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const turnus = await ctx.db
			.query("turnus")
			.filter((q) => q.eq(q.field("competitionId"), competitionId))
			.collect();
		return turnus;
	},
});

const APPARATUS_ORDER = ["RE", "SOL", "AB", "ST", "BP"];

export const shouldGymnastPerformAtApparatus = (
	gender: string,
	apparatus: string,
): boolean => {
	if (apparatus === "BP") {
		return gender === "M";
	}
	return true;
};

export const getNextApparatus = (
	current: string,
	availableApparatus: string[],
): string => {
	const currentIndex = APPARATUS_ORDER.indexOf(current);
	if (currentIndex === -1) return current;

	for (let i = 1; i <= APPARATUS_ORDER.length; i++) {
		const nextIndex = (currentIndex + i) % APPARATUS_ORDER.length;
		const nextApp = APPARATUS_ORDER[nextIndex];
		if (availableApparatus.includes(nextApp as string)) {
			return nextApp as string;
		}
	}
	return current;
};

// Internal function to check if a rotation is complete and rotate if so
export const internalRotateIfComplete = async (
	ctx: MutationCtx,
	turnusId: Id<"turnus">,
) => {
	const turnus = await ctx.db.get(turnusId);
	if (!turnus || turnus.isFinished) return;

	const groups = await ctx.db
		.query("group")
		.withIndex("by_turnus", (q) => q.eq("turnusId", turnusId))
		.collect();

	const panels = await Promise.all(
		turnus.judgePanelsId.map((id) => ctx.db.get(id)),
	);
	const availableApparatus = panels
		.filter((p): p is Doc<"judgePanel"> => p !== null)
		.map((p) => p.apparatus);

	// Check if every gymnast in the turnus who SHOULD perform has a score for the current apparatus
	for (const panel of panels) {
		if (!panel) continue;
		const groupsAtApparatus = groups.filter(
			(g) => g.apparatusCurrent === panel.apparatus,
		);
		const gymnastIds = groupsAtApparatus.flatMap((g) => g.gymnastsId);

		const gymnasts = await Promise.all(gymnastIds.map((id) => ctx.db.get(id)));

		const gymnastsWhoShouldPerform = gymnasts.filter(
			(g): g is Doc<"gymnast"> =>
				g !== null &&
				shouldGymnastPerformAtApparatus(g.gender, panel.apparatus),
		);

		const scores = await ctx.db
			.query("score")
			.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panel._id))
			.collect();

		const scoredGymnastIds = new Set(scores.map((s) => s.gymnastId));
		const missing = gymnastsWhoShouldPerform.filter(
			(g) => !scoredGymnastIds.has(g._id),
		).length;

		if (missing > 0) return; // Still scores missing for at least one apparatus
	}

	// If we reach here, all scores for current rotation are in.
	const currentRotationIndex = turnus.rotationIndex ?? 0;
	const totalRotationsNeeded = availableApparatus.length;

	if (currentRotationIndex < totalRotationsNeeded - 1) {
		// Normal rotation: Move all groups to next apparatus
		for (const group of groups) {
			const nextApp = getNextApparatus(
				group.apparatusCurrent,
				availableApparatus,
			);
			await ctx.db.patch(group._id, { apparatusCurrent: nextApp });
		}
		await ctx.db.patch(turnusId, {
			rotationIndex: currentRotationIndex + 1,
		});
	} else {
		// All rotations done for all groups
		await ctx.db.patch(turnusId, { isFinished: true });
	}
};

export const rotateTurnus = mutation({
	args: {
		turnusId: v.id("turnus"),
	},
	handler: async (ctx, { turnusId }) => {
		await requireAdmin(ctx);
		const turnus = await ctx.db.get(turnusId);
		if (!turnus) throw new Error("Turnus not found");

		const panels = await Promise.all(
			turnus.judgePanelsId.map((id) => ctx.db.get(id)),
		);
		const availableApparatus = panels
			.filter((p): p is Doc<"judgePanel"> => p !== null)
			.map((p) => p.apparatus);

		const groups = await ctx.db
			.query("group")
			.withIndex("by_turnus", (q) => q.eq("turnusId", turnusId))
			.collect();

		// Fill in missing scores with 0 before rotating
		for (const panel of panels) {
			if (!panel) continue;
			const groupsAtApparatus = groups.filter(
				(g) => g.apparatusCurrent === panel.apparatus,
			);
			const gymnastIds = groupsAtApparatus.flatMap((g) => g.gymnastsId);

			const gymnasts = await Promise.all(
				gymnastIds.map((id) => ctx.db.get(id)),
			);

			const gymnastsWhoShouldPerform = gymnasts.filter(
				(g): g is Doc<"gymnast"> =>
					g !== null &&
					shouldGymnastPerformAtApparatus(g.gender, panel.apparatus),
			);

			const existingScores = await ctx.db
				.query("score")
				.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panel._id))
				.collect();

			const scoredGymnastIds = new Set(existingScores.map((s) => s.gymnastId));

			for (const gymnast of gymnastsWhoShouldPerform) {
				if (!scoredGymnastIds.has(gymnast._id)) {
					// Insert a score of 0 if missing
					await ctx.db.insert("score", {
						gymnastId: gymnast._id,
						judgesPanelId: panel._id,
						score1: 0,
						score2: 0,
						average: 0,
						validated: false,
					});
				}
			}
		}

		const currentRotationIndex = turnus.rotationIndex ?? 0;
		const totalRotationsNeeded = availableApparatus.length;

		if (currentRotationIndex < totalRotationsNeeded - 1) {
			for (const group of groups) {
				const nextApp = getNextApparatus(
					group.apparatusCurrent,
					availableApparatus,
				);
				await ctx.db.patch(group._id, { apparatusCurrent: nextApp });
			}

			await ctx.db.patch(turnusId, {
				rotationIndex: currentRotationIndex + 1,
			});
		} else {
			await ctx.db.patch(turnusId, { isFinished: true });
		}
	},
});

export const getGymnastsForTurnus = query({
	args: {
		turnusId: v.id("turnus"),
		apparatus: v.optional(v.string()),
	},
	handler: async (ctx, { turnusId, apparatus }) => {
		const turnus = await ctx.db.get(turnusId);
		if (!turnus) return [];
		// ... rest of getGymnastsForTurnus code

		// Find all groups for the given turnus
		let groups = await ctx.db
			.query("group")
			.withIndex("by_turnus", (q) => q.eq("turnusId", turnusId))
			.collect();

		if (groups.length === 0) {
			return [];
		}

		// Filter groups by current apparatus if specified
		if (apparatus) {
			groups = groups.filter((g) => g.apparatusCurrent === apparatus);
		}

		const panels = await Promise.all(
			turnus.judgePanelsId.map((id) => ctx.db.get(id)),
		);
		const availableApparatus = panels
			.filter((p): p is Doc<"judgePanel"> => p !== null)
			.map((p) => p.apparatus);

		const allGymnasts: (Doc<"gymnast"> & {
			categoryName: string;
			groupIndex: number;
			orderInGroup: number;
		})[] = [];

		const categories = await ctx.db.query("category").collect();

		for (let groupIdx = 0; groupIdx < groups.length; groupIdx++) {
			const group = groups[groupIdx];
			if (!group) continue;
			const gymnastIds = group.gymnastsId;

			// Determine how many rotations this group has done
			let rotationsDone = 0;
			let tempApp = group.apparatusStart;
			while (tempApp !== group.apparatusCurrent) {
				const next = getNextApparatus(tempApp, availableApparatus);
				if (next === tempApp) break; // Should not happen if data is consistent
				tempApp = next;
				rotationsDone++;
			}

			const gymnasts = await Promise.all(
				gymnastIds.map((gymnastId) => ctx.db.get(gymnastId)),
			);

			const validGymnasts = gymnasts.filter(
				(gymnast): gymnast is Doc<"gymnast"> => gymnast !== null,
			);

			// Apply gymnast rotation: first goes last for each rotation
			const rotatedGymnasts = [...validGymnasts];
			for (let r = 0; r < rotationsDone; r++) {
				const first = rotatedGymnasts.shift();
				if (first) rotatedGymnasts.push(first);
			}

			for (let i = 0; i < rotatedGymnasts.length; i++) {
				const gymnast = rotatedGymnasts[i];
				if (!gymnast) continue;

				const performsAtApparatus = apparatus
					? shouldGymnastPerformAtApparatus(gymnast.gender, apparatus)
					: true;

				// If an apparatus is specified, we filter out those who don't perform
				if (apparatus && !performsAtApparatus) continue;

				const category = categories.find((c) => c._id === gymnast.categoryId);
				allGymnasts.push({
					...gymnast,
					categoryName: category?.name ?? "Inconnue",
					groupIndex: groupIdx,
					orderInGroup: i,
				});
			}
		}

		// Sort: Group order first, then order in group
		return allGymnasts.sort((a, b) => {
			if (a.groupIndex !== b.groupIndex) return a.groupIndex - b.groupIndex;
			return a.orderInGroup - b.orderInGroup;
		});
	},
});

export const getTurnusStatus = query({
	args: { turnusId: v.id("turnus") },
	handler: async (ctx, { turnusId }) => {
		const turnus = await ctx.db.get(turnusId);
		if (!turnus) return null;

		const groups = await ctx.db
			.query("group")
			.withIndex("by_turnus", (q) => q.eq("turnusId", turnusId))
			.collect();

		const panels = await Promise.all(
			turnus.judgePanelsId.map((id) => ctx.db.get(id)),
		);

		const status = [];

		for (const panel of panels) {
			if (!panel) continue;
			const groupsAtApparatus = groups.filter(
				(g) => g.apparatusCurrent === panel.apparatus,
			);
			const gymnastIds = groupsAtApparatus.flatMap((g) => g.gymnastsId);

			const gymnasts = await Promise.all(
				gymnastIds.map((id) => ctx.db.get(id)),
			);

			const gymnastsWhoShouldPerform = gymnasts.filter(
				(g): g is Doc<"gymnast"> =>
					g !== null &&
					shouldGymnastPerformAtApparatus(g.gender, panel.apparatus),
			);

			const scores = await ctx.db
				.query("score")
				.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panel._id))
				.collect();

			const scoredGymnastIds = new Set(scores.map((s) => s.gymnastId));
			const scoredCount = gymnastsWhoShouldPerform.filter((g) =>
				scoredGymnastIds.has(g._id),
			).length;

			status.push({
				apparatus: panel.apparatus,
				total: gymnastsWhoShouldPerform.length,
				scored: scoredCount,
				missing: gymnastsWhoShouldPerform.length - scoredCount,
			});
		}

		return { status, isFinished: turnus.isFinished ?? false };
	},
});
