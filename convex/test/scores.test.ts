import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("scores", () => {
	let t: ReturnType<typeof convexTest>;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let gymnastId: Id<"gymnast">;
	let judgePanelId: Id<"judgePanel">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		// Setup data more easily using t.run
		await t.run(async (ctx) => {
			const competitionId = await ctx.db.insert("competition", {
				name: "Score Test Comp",
				location: "Location",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Region",
				type: "Type",
			});
			clubId = await ctx.db.insert("club", {
				name: "Test Club",
				email: "test@club.com",
				password: "password",
			});
			categoryId = await ctx.db.insert("category", {
				name: "P1",
				gender: "M",
			});
			gymnastId = await ctx.db.insert("gymnast", {
				firstName: "John",
				lastName: "Doe",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			judgePanelId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "SOL",
				competitionId,
			});
		});
	});

	it("should upsert a score and calculate average", async () => {
		const scoreId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanelId,
				score1: 9.5,
				score2: 9.7,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId,
			judgesPanelId: judgePanelId,
		});

		expect(score).not.toBeNull();
		expect(score?.score1).toBe(9.5);
		expect(score?.score2).toBe(9.7);
		expect(score?.average).toBe(9.6);
	});

	it("should handle same scores average", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanelId,
				score1: 8.0,
				score2: 8.0,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId,
			judgesPanelId: judgePanelId,
		});

		expect(score?.average).toBe(8.0);
	});

	it("should update existing score", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.2,
			});

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanelId,
				score1: 9.5,
				score2: 9.5,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId,
			judgesPanelId: judgePanelId,
		});

		expect(score?.score1).toBe(9.5);
		expect(score?.average).toBe(9.5);
	});
});
