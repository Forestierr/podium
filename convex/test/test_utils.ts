import { ConvexTest } from "convex-test";
import { Id } from "../_generated/dataModel";

export async function setupTestUser(
	t: any,
	role: "admin" | "judge" | undefined,
) {
	let userId: Id<"users">;
	await t.run(async (ctx: any) => {
		userId = await ctx.db.insert("users", {
			email: `${role || "anon"}@test.com`,
			role: role,
		});
	});
	return userId!;
}
