import type { convexTest } from "convex-test";
import type { Id } from "../_generated/dataModel";

export async function setupTestUser(
	t: ReturnType<typeof convexTest>,
	role: "admin" | "judge" | undefined,
) {
	let userId: Id<"users"> | null = null;
	await t.run(async (ctx) => {
		userId = await ctx.db.insert("users", {
			email: `${role || "anon"}@test.com`,
			role: role,
		});
	});
	if (!userId) throw new Error("Failed to create test user");
	return userId;
}
