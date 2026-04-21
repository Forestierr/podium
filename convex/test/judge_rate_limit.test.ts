import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";

describe("judge rate limit", () => {
	it("should increment on failure and block after 5 attempts, then reset on success", async () => {
		const t = convexTest(schema);
		const key = "test-fingerprint";

		// 1. Initially check should pass
		await t.query(api.judge.checkRateLimit, { key });

		// 2. Simulate 4 failures
		for (let i = 0; i < 4; i++) {
			await t.mutation(api.judge.incrementRateLimit, { key });
		}

		// 3. 5th check should still pass (it's the 5th attempt that blocks subsequent ones)
		await t.query(api.judge.checkRateLimit, { key });
		await t.mutation(api.judge.incrementRateLimit, { key });

		// 4. 6th check should fail
		await expect(t.query(api.judge.checkRateLimit, { key })).rejects.toThrow(
			/Trop de tentatives/,
		);

		// 5. Simulate success reset
		await t.mutation(api.judge.resetRateLimit, { key });

		// 6. Check should pass again
		await t.query(api.judge.checkRateLimit, { key });
	});
});
