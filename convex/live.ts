import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { query } from "./_generated/server";
import { getNextApparatus, shouldGymnastPerformAtApparatus } from "./turnus";

export const getLiveTV = query({
	args: { competitionId: v.id("competition") },
	handler: async (ctx, { competitionId }) => {
		const competition = await ctx.db.get(competitionId);
		if (!competition) return null;

		const now = Date.now();
		const bypass = competition.bypassTimeCheck ?? false;

		// Get all turnuses for this competition
		const allTurnuses = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.collect();

		// Filter for active turnuses: non-finished AND (bypass OR current time is within range)
		let turnuses = allTurnuses.filter((t) => {
			const isNotFinished = !t.isFinished;
			const isTimeActive = bypass || (now >= t.startTime && now <= t.endTime);
			return isNotFinished && isTimeActive;
		});

		if (turnuses.length === 0) {
			// Fallback 1: Any non-finished turnus (ignore time)
			turnuses = allTurnuses.filter((t) => !t.isFinished);
		}

		if (turnuses.length === 0) {
			// Fallback 2: The most recently finished one
			const finishedTurnuses = allTurnuses.filter((t) => t.isFinished);
			if (finishedTurnuses.length > 0) {
				finishedTurnuses.sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0));
				const lastFinished = finishedTurnuses[0];
				if (lastFinished) {
					turnuses = [lastFinished];
				}
			}
		}

		if (turnuses.length === 0) {
			// If no turnuses at all, show all judge panels defined for the competition as a virtual turnus
			const panels = await ctx.db
				.query("judgePanel")
				.withIndex("by_competition", (q) =>
					q.eq("competitionId", competitionId),
				)
				.collect();

			return {
				competition,
				turnuses: [
					{
						_id: "none",
						side: "Configuration",
						date: "",
						startTime: 0,
						rotationIndex: 0,
						totalRotations: 0,
						apparatuses: panels.map((p) => ({
							apparatus: p.apparatus,
							currentGymnast: null as {
								firstName: string;
								lastName: string;
								category: string;
								club: string;
							} | null,
							previousGymnast: null as {
								firstName: string;
								lastName: string;
								category: string;
								club: string;
							} | null,
							previousScore: null as number | null,
						})),
					},
				],
			};
		}

		// Sort turnuses by startTime to get the "current" one(s)
		turnuses.sort((a, b) => a.startTime - b.startTime);

		// For simplicity, we'll take all non-finished turnuses
		// In many cases there might be only one, or one per "side"

		const turnusResults = [];

		for (const turnus of turnuses) {
			const apparatuses = [];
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
				const groupsAtApparatus = groups.filter(
					(g) => g.apparatusCurrent === apparatus,
				);

				const allGymnastsAtApparatus = [];
				for (const group of groupsAtApparatus) {
					const gymnasts = await Promise.all(
						group.gymnastsId.map((gid) => ctx.db.get(gid)),
					);
					const validGymnasts = gymnasts.filter(
						(g): g is Doc<"gymnast"> => g !== null,
					);

					let rotationsDone = 0;
					let tempApp = group.apparatusStart;
					while (tempApp !== apparatus) {
						const next = getNextApparatus(tempApp, availableApparatus);
						if (next === tempApp) break;
						tempApp = next;
						rotationsDone++;
					}

					const rotatedGymnasts = [...validGymnasts];
					for (let r = 0; r < rotationsDone; r++) {
						const first = rotatedGymnasts.shift();
						if (first) rotatedGymnasts.push(first);
					}

					for (const g of rotatedGymnasts) {
						if (!shouldGymnastPerformAtApparatus(g.gender, apparatus)) {
							continue;
						}
						const category = await ctx.db.get(g.categoryId);
						const club = await ctx.db.get(g.clubId);
						allGymnastsAtApparatus.push({
							...g,
							categoryName: category?.name ?? "",
							clubName: club?.name ?? "",
						});
					}
				}

				if (allGymnastsAtApparatus.length === 0) continue;

				const scores = await ctx.db
					.query("score")
					.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", panel._id))
					.collect();

				const scoredGymnastIds = new Set(scores.map((s) => s.gymnastId));
				let currentGymnast = null;
				let previousGymnast = null;
				let previousScore = null;

				const currentIdx = allGymnastsAtApparatus.findIndex(
					(g) => !scoredGymnastIds.has(g._id),
				);

				if (currentIdx !== -1) {
					const g = allGymnastsAtApparatus[currentIdx];
					if (g) {
						currentGymnast = {
							firstName: g.firstName,
							lastName: g.lastName,
							category: g.categoryName,
							club: g.clubName,
						};
					}
					if (currentIdx > 0) {
						const prev = allGymnastsAtApparatus[currentIdx - 1];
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
					}
				}

				if (!previousGymnast && scores.length > 0) {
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

				apparatuses.push({
					apparatus,
					currentGymnast,
					previousGymnast,
					previousScore,
				});
			}

			if (apparatuses.length > 0) {
				turnusResults.push({
					_id: turnus._id,
					side: turnus.side,
					date: turnus.date,
					startTime: turnus.startTime,
					rotationIndex: (turnus.rotationIndex ?? 0) + 1,
					totalRotations: availableApparatus.length,
					apparatuses: apparatuses.sort((a, b) =>
						a.apparatus.localeCompare(b.apparatus),
					),
				});
			}
		}

		return {
			competition,
			turnuses: turnusResults,
		};
	},
});
