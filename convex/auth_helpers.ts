import type { Auth } from "convex/server";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { getViewerId } from "./auth";

export async function getViewer(
	ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users"> | null> {
	const userId = await getViewerId(ctx);
	if (!userId) return null;
	return await ctx.db.get(userId);
}

export async function isAdmin(ctx: QueryCtx | MutationCtx): Promise<boolean> {
	const user = await getViewer(ctx);
	return user?.role === "admin";
}

export async function isJudge(ctx: QueryCtx | MutationCtx): Promise<boolean> {
	const user = await getViewer(ctx);
	return user?.role === "judge" || user?.role === "admin"; // Admins can do what judges do
}

export async function requireAdmin(
	ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
	const user = await getViewer(ctx);
	if (!user || user.role !== "admin") {
		throw new Error("Unauthorized: Admin role required");
	}
	return user;
}

export async function requireJudge(
	ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
	const user = await getViewer(ctx);
	if (!user || (user.role !== "judge" && user.role !== "admin")) {
		throw new Error("Unauthorized: Judge role required");
	}
	return user;
}
