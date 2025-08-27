import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { type QueryCtx, action, mutation, query } from "./_generated/server";
import { getViewerId } from "./auth";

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
