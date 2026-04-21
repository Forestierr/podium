import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("Authentication and Roles", () => {
	it("should prevent non-admins from creating competitions", async () => {
		const t = convexTest(schema);

		// Anonymous user
		await expect(
			t.mutation(api.competitions.createCompetition, {
				name: "Fail",
				location: "Fail",
				startDate: "2024-01-01",
				endDate: "2024-01-02",
				region: "Fail",
				type: "Fail",
			}),
		).rejects.toThrow("Unauthorized: Admin role required");

		// Judge user
		const judgeId = await setupTestUser(t, "judge");

		await expect(
			t
				.withIdentity({ subject: judgeId })
				.mutation(api.competitions.createCompetition, {
					name: "Fail Judge",
					location: "Fail",
					startDate: "2024-01-01",
					endDate: "2024-01-02",
					region: "Fail",
					type: "Fail",
				}),
		).rejects.toThrow("Unauthorized: Admin role required");
	});

	it("should allow admins to create competitions", async () => {
		const t = convexTest(schema);
		const adminId = await setupTestUser(t, "admin");

		const compId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.competitions.createCompetition, {
				name: "Success Admin",
				location: "Success",
				startDate: "2024-01-01",
				endDate: "2024-01-02",
				region: "Success",
				type: "Success",
			});

		expect(compId).toBeDefined();
	});

	it("should only allow judges to upsert scores", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");
		let gymnastId: Id<"gymnast"> | null = null;
		let panelId: Id<"judgePanel"> | null = null;

		await t.run(async (ctx) => {
			const competitionId = await ctx.db.insert("competition", {
				name: "C",
				location: "L",
				startDate: "2024-01-01",
				endDate: "2024-01-02",
				region: "R",
				type: "T",
			});
			const clubId = await ctx.db.insert("club", {
				name: "C",
				email: "e",
				password: "p",
			});
			const catId = await ctx.db.insert("category", { name: "C", gender: "M" });
			gymnastId = await ctx.db.insert("gymnast", {
				firstName: "J",
				lastName: "D",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId: catId,
			});
			panelId = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId,
			});
		});

		if (!gymnastId || !panelId) throw new Error("Setup failed");

		// Fail for anonymous
		await expect(
			t.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastId,
				judgesPanelId: panelId,
				score1: 9,
				score2: 9,
			}),
		).rejects.toThrow("Unauthorized: Judge role required");

		// Success for judge
		await t
			.withIdentity({ subject: judgeId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastId,
				judgesPanelId: panelId,
				score1: 9.5,
				score2: 9.6,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId: gymnastId,
			judgesPanelId: panelId,
		});
		expect(score?.score1).toBe(9.5);
	});
});
