import { v } from "convex/values";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import { action, mutation, query, QueryCtx } from "./_generated/server";
import { getViewerId } from "./auth";

// Compétitions : listes des compétitons.
export const competitions = query({
  args: {},
    handler: async (ctx: QueryCtx) => {
        const competitions = await ctx.db
        .query("competition")
        .withIndex("by_date", (q: any) => q.order("startTime", "desc"))
        .collect();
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
    { competitionId, numberOfResults }: { competitionId: string; numberOfResults?: number }
  ) => {
    const tournusList = await ctx.db
      .query("tournus")
      .withIndex("by_competition", (q: any) => q.eq("competitionId", competitionId))
      .collect();

    const judgePanelIds: string[] = tournusList.flatMap((tournus: Doc<"tournus">) => tournus.judgePanelsId);

    const judgePanels = await ctx.db
      .query("judgePanel")
      .filter((jp: Doc<"judgePanel">) => judgePanelIds.includes(jp._id))
      .collect();

    const judgePanelIdSet = new Set(judgePanels.map((jp: Doc<"judgePanel">) => jp._id));

    const scores = await ctx.db
      .query("score")
      .filter((score: Doc<"score">) => score.judgePanelId && judgePanelIdSet.has(score.judgePanelId))
      .order("average", "desc")
      .take(numberOfResults ?? 20)
      .collect();

    return scores;
  },
});

// Résultats : quels résultats (catégories) sont dispo (final = true) ?
export const availableResults = query({
  args: { competitionId: v.id("competition") },
    handler: async (ctx: QueryCtx, { competitionId }: { competitionId: string }) => {
        const results = await ctx.db
        .query("result")
        .withIndex("by_competition", (q: any) => q.eq("competitionId", competitionId))
        .filter((result: Doc<"result">) => result.final === true)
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
    { competitionId, categoryId }: { competitionId: string; categoryId: string }
    ) => {
    // tournus de la competition -> groupes de la tournus -> gymnastes du groupe -> catégorie du gymnaste & notes du gymnaste
    const tournusList = await ctx.db
        .query("tournus")
        .withIndex("by_competition", (q: any) => q.eq("competitionId", competitionId))
        .collect();

    const groups = await ctx.db
        .query("group")
        .withIndex("by_tournus", (q: any) => q.in("tournusId", tournusList.map((t: Doc<"tournus">) => t._id)))
        .collect();

    const gymnastIds = groups.flatMap((group: Doc<"group">) => group.gymnastsId);

    const gymnasts = await ctx.db
        .query("gymnast")
        .filter((gymnast: Doc<"gymnast">) => gymnastIds.includes(gymnast._id) && gymnast.categoryId === categoryId)
        .collect();

    const gymnastIdSet = new Set(gymnasts.map((g: Doc<"gymnast">) => g._id));

    const scores = await ctx.db
        .query("score")
        .withIndex("by_gymnast", (q: any) => q.in("gymnastId", Array.from(gymnastIdSet)))
        .collect();

    const gymnastScores = scores.filter((score: Doc<"score">) => score.gymnastId === gymnasts._id);
    return gymnastScores;
});


// Résultats par catégorie : gymnastes d’une catégories, les 4 ou 5 notes avec classement.

// Résultats par équipe

// Listes de départs des gymnastes pour 1 engins (pour les juges)

// Horaire : tournus avec société
const schedule = query({
  args: { competitionId: v.id("competition") },
    handler: async (ctx: QueryCtx, { competitionId }: { competitionId: string }) => {
        const tournusList = await ctx.db
        .query("tournus")
        .withIndex("by_competition", (q: any) => q.eq("competitionId", competitionId))
        .order("date", "asc")
        .order("startTime", "asc")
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
    { competitionId, gymnastId }: { competitionId: string; gymnastId: string }
  ) => {
    const gymnaste = await ctx.db.get(gymnastId);
    if (!gymnaste) {
        throw new Error("Gymnaste not found");
    }

    const scores = await ctx.db
      .query("score")
      .filter((score: Doc<"score">) => score.gymnastId === gymnastId)
      .union((q: any) =>
        q.query("jugePanel").filter((jp: Doc<"judgePanel">) => jp._id === q.field("judgesPanelId")).union((q2: any) =>
          q2.query("tournus").filter((t: Doc<"tournus">) => t.competitionId === competitionId && q2.field("judgePanelsId").includes(q2.field("judgesPanelId")))
      )
    )
    .collect(); 

    return scores;
  },
});


