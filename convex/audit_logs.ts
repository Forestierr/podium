import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const getLogs = query({
	args: {
		competitionId: v.optional(v.id("competition")),
		limit: v.optional(v.number()),
		search: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);

		const allLogs = await (args.competitionId
			? ctx.db
					.query("auditLogs")
					.withIndex("by_competition", (q) =>
						q.eq("competitionId", args.competitionId),
					)
			: ctx.db.query("auditLogs").withIndex("by_timestamp")
		)
			.order("desc")
			.collect();

		// Filter by search string if provided
		let filteredLogs = allLogs;
		if (args.search) {
			const searchLower = args.search.toLowerCase();
			filteredLogs = allLogs.filter(
				(log) =>
					log.action.toLowerCase().includes(searchLower) ||
					log.details.toLowerCase().includes(searchLower) ||
					log.entityType.toLowerCase().includes(searchLower),
			);
		}

		// Take limit
		const limitedLogs = args.limit
			? filteredLogs.slice(0, args.limit)
			: filteredLogs;

		// Enrich with user info
		return await Promise.all(
			limitedLogs.map(async (log) => {
				const user = await ctx.db.get(log.userId);
				return {
					...log,
					userName: user?.name || "Utilisateur inconnu",
					userEmail: user?.email || "Inconnu",
				};
			}),
		);
	},
});
