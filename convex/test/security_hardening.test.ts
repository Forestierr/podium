import { convexTest } from "convex-test";
import { describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("Security: Protected Mutations", () => {
	it("should prevent unauthorized access to migrations", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");

		// Anonymous
		await expect(
			t.mutation(api.migrations.migrateSexToGenderInCategories, {}),
		).rejects.toThrow("Unauthorized: Admin role required");

		// Judge
		await expect(
			t
				.withIdentity({ subject: judgeId })
				.mutation(api.migrations.migrateSexToGenderInCategories, {}),
		).rejects.toThrow("Unauthorized: Admin role required");
	});

	it("should prevent unauthorized access to seed functions", async () => {
		const t = convexTest(schema);
		await setupTestUser(t, "admin"); // Ensure an admin exists so bootstrap is disabled
		const judgeId = await setupTestUser(t, "judge");

		// Anonymous
		await expect(
			t.mutation(api.seed.createuserWithRole, {
				email: "hacker@test.com",
				name: "Hacker",
				role: "admin",
			}),
		).rejects.toThrow("Unauthorized: Admin role required");

		// Judge
		await expect(
			t
				.withIdentity({ subject: judgeId })
				.mutation(api.seed.createuserWithRole, {
					email: "hacker@test.com",
					name: "Hacker",
					role: "admin",
				}),
		).rejects.toThrow("Unauthorized: Admin role required");
	});

	it("should prevent unauthorized access to presence heartbeat", async () => {
		const t = convexTest(schema);

		// Anonymous
		await expect(
			t.mutation(api.presence.heartbeat, {
				roomId: "room1",
				userId: "user1",
				sessionId: "sess1",
				interval: 5000,
			}),
		).rejects.toThrow("Unauthorized: Judge role required");
	});
});

describe("Rate Limiting Unit Tests", () => {
	it("should lock out after 5 attempts and respect cooldown", async () => {
		const t = convexTest(schema);
		const key = "test-rate-limit";

		// 1st attempt
		await t.mutation(api.judge.incrementRateLimit, { key });
		let limit = await t.run(async (ctx) =>
			ctx.db
				.query("rateLimits")
				.withIndex("by_key", (q) => q.eq("key", key))
				.unique(),
		);
		expect(limit?.attempts).toBe(1);

		// 4 more attempts
		for (let i = 0; i < 4; i++) {
			await t.mutation(api.judge.incrementRateLimit, { key });
		}

		limit = await t.run(async (ctx) =>
			ctx.db
				.query("rateLimits")
				.withIndex("by_key", (q) => q.eq("key", key))
				.unique(),
		);
		expect(limit?.attempts).toBe(5);

		// Verify reset after 60s (mocking time isn't easy here, but we can verify the reset logic in incrementRateLimit)
		// We'll simulate a 61s jump by patching the record directly
		await t.run(async (ctx) => {
			const record = await ctx.db
				.query("rateLimits")
				.withIndex("by_key", (q) => q.eq("key", key))
				.unique();
			if (record) {
				await ctx.db.patch(record._id, {
					lastAttempt: Date.now() - 61000,
				});
			}
		});

		// 6th attempt should reset to 1
		await t.mutation(api.judge.incrementRateLimit, { key });
		limit = await t.run(async (ctx) =>
			ctx.db
				.query("rateLimits")
				.withIndex("by_key", (q) => q.eq("key", key))
				.unique(),
		);
		expect(limit?.attempts).toBe(1);
	});
});
