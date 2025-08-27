import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";
import { getViewerId } from "./auth";

// Compétitions : listes des compétitons.
export const competitions = query({
	args: {},
	handler: async (ctx: QueryCtx) => {
		const competitions = await ctx.db.query("competition").collect();
		return competitions;
	},
});

// Résultats live : "20" (ou avec un select max ~50) dernières note pour une compétitions
export const liveResults = query({
	args: {
		competitionId: v.id("competition"),
		numberOfResults: v.number(),
	},

	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			numberOfResults,
		}: { competitionId: string; numberOfResults?: number },
	) => {
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.collect();

		const judgePanelIds: string[] = tournusList.flatMap(
			(tournus: Doc<"tournus">) => tournus.judgePanelsId,
		);

		const judgePanels = await ctx.db
			.query("judgePanel")
			.withIndex("by_id", (q: any) => q.in("_id", judgePanelIds))
			.collect();

		const judgePanelIdSet = new Set(
			judgePanels.map((jp: Doc<"judgePanel">) => jp._id),
		);

		const scores = await ctx.db
			.query("score")
			.withIndex("by_judgePanel", (q: any) =>
				q.in("judgesPanelId", Array.from(judgePanelIdSet)),
			)
			.take(numberOfResults ?? 20);

		return scores;
	},
});

// Résultats : quels résultats (catégories) sont dispo (final = true) ?
export const availableResults = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const results = await ctx.db
			.query("result")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.filter((q: any) => q.eq(q.field("final"), true))
			.collect();

		return results;
	},
});

// Vérification des notes : Affichage de la listes des gymnastes sans classement ni total.
export const scoresToVerify = query({
	args: {
		competitionId: v.id("competition"),
		categoryId: v.id("category"),
	},
	handler: async (
		ctx: QueryCtx,
		{
			competitionId,
			categoryId,
		}: { competitionId: string; categoryId: string },
	) => {
		// tournus de la competition -> groupes de la tournus -> gymnastes du groupe -> catégorie du gymnaste & notes du gymnaste
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) =>
				q.eq("competitionId", competitionId),
			)
			.collect();

		const groups = await ctx.db
			.query("group")
			.withIndex("by_tournus", (q: any) =>
				q.in(
					"tournusId",
					tournusList.map((t: Doc<"tournus">) => t._id),
				),
			)
			.collect();

		const gymnastIds = groups.flatMap(
			(group: Doc<"group">) => group.gymnastsId,
		);

		const gymnasts = await ctx.db
			.query("gymnast")
			.filter(
				(q: any) =>
					q.in(q.field("_id"), gymnastIds) &&
					q.eq(q.field("categoryId"), categoryId),
			)
			.collect();

		const gymnastIdSet = new Set(gymnasts.map((g: Doc<"gymnast">) => g._id));

		const scores = await ctx.db
			.query("score")
			.withIndex("by_gymnast", (q: any) =>
				q.in("gymnastId", Array.from(gymnastIdSet)),
			)
			.collect();

		const gymnastScores = scores.filter((score: Doc<"score">) =>
			gymnasts.some((g: Doc<"gymnast">) => g._id === score.gymnastId),
		);
		return gymnastScores;
	},
});

// Résultats par catégorie : gymnastes d’une catégories, les 4 ou 5 notes avec classement.

// Résultats par équipe

// Listes de départs des gymnastes pour 1 engins (pour les juges)

// Horaire : tournus avec société
const schedule = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: string },
	) => {
		const tournusList = await ctx.db
			.query("tournus")
			.withIndex("by_competition", (q: any) =>
				q
					.eq("competitionId", competitionId)
					.order("date", "asc")
					.order("startTime", "asc"),
			)
			.collect();

		return tournusList;
	},
});

// Liste de départ : tournus, group, gymnastes, société

// Notes d’un gymnastes: note d’un gymnastes pour une compétition.
export const gymnastScores = query({
	args: {
		competitionId: v.id("competition"),
		gymnastId: v.id("gymnast"),
	},

	handler: async (
		ctx: QueryCtx,
		{ competitionId, gymnastId }: { competitionId: string; gymnastId: string },
	) => {
		const gymnaste = await ctx.db
			.query("gymnast")
			.withIndex("by_id", (q: any) => q.eq("_id", gymnastId))
			.first();

		if (!gymnaste) {
			throw new Error("Gymnaste not found");
		}

		const scores = await ctx.db
			.query("score")
			.filter((q: any) => q.eq(q.field("gymnastId"), gymnastId))
			.collect();

		// TODO: ???

		return scores;
	},
});
