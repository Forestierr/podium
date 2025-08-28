import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation } from "./_generated/server"; // Removed unused QueryCtx and query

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
        // Find the first turnus for this judge in the competition
        // First, query all turnuses for the competition, then filter in memory
        const allCompetitionTurnuses = await ctx.db
            .query("turnus")
            .filter((q) => q.eq(q.field("competitionId"), args.competitionId))
            .collect();

        // Filter the turnuses to find those where this judge is participating
        const relevantTurnuses = allCompetitionTurnuses.filter(turnus =>
            turnus.judgesId.some(id => id === args.judgeId)
        );

        if (relevantTurnuses.length > 0) {
            // Sort turnuses to find the earliest one
            relevantTurnuses.sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.startTime}:00`).getTime();
                const dateB = new Date(`${b.date}T${b.startTime}:00`).getTime();
                return dateA - dateB;
            });

            const firstTurnus = relevantTurnuses[0];
            const turnusStartTimeMs = new Date(`${firstTurnus.date}T${firstTurnus.startTime}:00`).getTime();
            const fifteenMinutesBefore = 15 * 60 * 1000; // 15 minutes in milliseconds
            const allowedSignInAfter = turnusStartTimeMs - fifteenMinutesBefore;

            
            // Update the judge's user record with the calculated allowedSignInAfter
            const id = await getViewerId(ctx);
            await ctx.db.patch(args.judgeId, {
                invitedBy: id ?? undefined,
                allowedSignInAfter: allowedSignInAfter,
            });
        }
    },
});
