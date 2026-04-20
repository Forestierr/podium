import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, query } from "./_generated/server";
import { getNextApparatus } from "./turnus";

export const getLiveTV = query({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		const competition = await ctx.db.get(competitionId);
		if (!competition) return null;

		let turnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.filter((q) => q.eq(q.field("isFinished"), false))
			.collect();

		if (turnuses.length === 0) {
			// If all turnuses are finished, show the most recently finished one
			const finishedTurnuses = await ctx.db
				.query("turnus")
				.withIndex("by_competition", (q) =>
					q.eq("competitionId", competitionId),
				)
				.filter((q) => q.eq(q.field("isFinished"), true))
				.collect();

			if (finishedTurnuses.length > 0) {
				// Take the one that finished last (using endTime or startTime as proxy)
				finishedTurnuses.sort((a, b) => b.endTime - a.endTime);
				const lastFinished = finishedTurnuses[0];
				if (lastFinished) {
					turnuses = [lastFinished];
				}
			}
		}

		if (turnuses.length === 0) return { competition, apparatuses: [] };

		// Sort turnuses by startTime to get the "current" one(s)
		turnuses.sort((a, b) => a.startTime - b.startTime);

		// For simplicity, we'll take all non-finished turnuses
		// In many cases there might be only one, or one per "side"

		const results = [];

		for (const turnus of turnuses) {
			const panels = await Promise.all(
				turnus.judgePanelsId.map((id) => ctx.db.get(id)),
			);
			const availableApparatus = panels
				.filter((p): p is Doc<"judgePanel"> => p !== null)
				.map((p) => p.apparatus);

			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();

			for (const panel of panels) {
				if (!panel) continue;

				const apparatus = panel.apparatus;

				// Get all gymnasts currently at this apparatus, in their rotated order
				const groupsAtApparatus = groups.filter(
					(g) => g.apparatusCurrent === apparatus,
				);

				const allGymnastsAtApparatus: (Doc<"gymnast"> & {
					categoryName: string;
					clubName: string;
				})[] = [];

				for (const group of groupsAtApparatus) {
					// Rotation logic (copied from turnus.ts)
					let rotationsDone = 0;
					let tempApp = group.apparatusStart;
					while (tempApp !== group.apparatusCurrent) {
						const next = getNextApparatus(tempApp, availableApparatus);
						if (next === tempApp) break;
						tempApp = next;
						rotationsDone++;
					}

					const gymnasts = await Promise.all(
						group.gymnastsId.map((gid) => ctx.db.get(gid)),
					);
					const validGymnasts = gymnasts.filter(
						(g): g is Doc<"gymnast"> => g !== null,
					);

					const rotatedGymnasts = [...validGymnasts];
					for (let r = 0; r < rotationsDone; r++) {
						const first = rotatedGymnasts.shift();
						if (first) rotatedGymnasts.push(first);
					}

					for (const g of rotatedGymnasts) {
						const category = await ctx.db.get(g.categoryId);
						const club = await ctx.db.get(g.clubId);
						allGymnastsAtApparatus.push({
							...g,
							categoryName: category?.name ?? "",
							clubName: club?.name ?? "",
						});
					}
				}

				// Find current and previous
				const scores = await ctx.db
					.query("score")
					.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panel._id))
					.collect();

				const scoredGymnastIds = new Set(scores.map((s) => s.gymnastId));

				let currentGymnast = null;
				let previousGymnast = null;
				let previousScore = null;

				for (let i = 0; i < allGymnastsAtApparatus.length; i++) {
					const g = allGymnastsAtApparatus[i];
					if (g && !scoredGymnastIds.has(g._id)) {
						currentGymnast = {
							firstName: g.firstName,
							lastName: g.lastName,
							category: g.categoryName,
							club: g.clubName,
						};

						// The previous one is the one who just finished
						if (i > 0) {
							const prev = allGymnastsAtApparatus[i - 1];
							if (prev) {
								const score = scores.find((s) => s.gymnastId === prev._id);
								previousGymnast = {
									firstName: prev.firstName,
									lastName: prev.lastName,
									category: prev.categoryName,
									club: prev.clubName,
								};
								previousScore = score?.average ?? null;
							}
						} else {
							// If it's the first gymnast of the rotation, previous is the last of the previous rotation?
							// Or just null. Let's look for the most recent score on this panel if not found in current group.
							if (scores.length > 0) {
								const latestScore = [...scores].sort(
									(a, b) => b._creationTime - a._creationTime,
								)[0];
								if (latestScore) {
									const prevG = await ctx.db.get(latestScore.gymnastId);
									if (prevG) {
										const category = await ctx.db.get(prevG.categoryId);
										const club = await ctx.db.get(prevG.clubId);
										previousGymnast = {
											firstName: prevG.firstName,
											lastName: prevG.lastName,
											category: category?.name ?? "",
											club: club?.name ?? "",
										};
										previousScore = latestScore.average;
									}
								}
							}
						}
						break;
					}
				}

				// If all scored, then current is null, and previous is the last one scored
				if (!currentGymnast && allGymnastsAtApparatus.length > 0) {
					const last =
						allGymnastsAtApparatus[allGymnastsAtApparatus.length - 1];
					if (last) {
						const score = scores.find((s) => s.gymnastId === last._id);
						previousGymnast = {
							firstName: last.firstName,
							lastName: last.lastName,
							category: last.categoryName,
							club: last.clubName,
						};
						previousScore = score?.average ?? null;
					}
				}

				results.push({
					apparatus,
					currentGymnast,
					previousGymnast,
					previousScore,
				});
			}
		}

		return {
			competition,
			apparatuses: results,
		};
	},
});
