import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";

export async function logAction(
	ctx: MutationCtx,
	{
		action,
		entityId,
		entityType,
		userId,
		details,
		competitionId,
	}: {
		action: string;
		entityId: string;
		entityType: string;
		userId: Id<"users">;
		details: string;
		competitionId?: Id<"competition">;
	},
) {
	await ctx.db.insert("auditLogs", {
		action,
		entityId,
		entityType,
		userId,
		details,
		timestamp: Date.now(),
		competitionId,
	});
}
