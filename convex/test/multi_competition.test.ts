import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("bug reproduction: mixed scores between competitions", () => {
	it("should not mix scores between two different competitions for the same gymnast", async () => {
		const t = convexTest(schema);
		const adminId = await setupTestUser(t, "admin");

		let competition1Id = "" as Id<"competition">;
		let competition2Id = "" as Id<"competition">;
		let gymnastId = "" as Id<"gymnast">;
		let judgePanel1Id = "" as Id<"judgePanel">;
		let judgePanel2Id = "" as Id<"judgePanel">;
		let categoryId = "" as Id<"category">;

		await t.run(async (ctx) => {
			categoryId = await ctx.db.insert("category", {
				name: "P1",
				gender: "M",
			});
			const clubId = await ctx.db.insert("club", {
				name: "FSG Lausanne",
				email: "fsg@lausanne.ch",
				password: "password",
			});
			gymnastId = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "Smith",
				birthYear: "2015",
				gender: "F",
				clubId,
				categoryId,
			});

			// Competition 1
			competition1Id = await ctx.db.insert("competition", {
				name: "Competition 1",
				location: "Lausanne",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
			});
			judgePanel1Id = await ctx.db.insert("judgePanel", {
				judgesId: [adminId],
				apparatus: "SOL",
				competitionId: competition1Id,
			});
			const turnus1Id = await ctx.db.insert("turnus", {
				competitionId: competition1Id,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanel1Id],
			});
			await ctx.db.insert("group", {
				turnusId: turnus1Id,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnastId],
			});

			// Competition 2
			competition2Id = await ctx.db.insert("competition", {
				name: "Competition 2",
				location: "Geneva",
				startDate: "2024-06-01",
				endDate: "2024-06-02",
				region: "Geneva",
				type: "Cantonal",
			});
			judgePanel2Id = await ctx.db.insert("judgePanel", {
				judgesId: [adminId],
				apparatus: "SOL",
				competitionId: competition2Id,
			});
			const turnus2Id = await ctx.db.insert("turnus", {
				competitionId: competition2Id,
				date: "2024-06-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanel2Id],
			});
			await ctx.db.insert("group", {
				turnusId: turnus2Id,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnastId],
			});
		});

		// 1. Add score in Competition 1
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastId,
				judgesPanelId: judgePanel1Id,
				score1: 9.5,
				score2: 9.5,
			});

		// 2. Check results for Competition 1
		const results1 = await t.query(api.results.categoryResults, {
			competitionId: competition1Id,
			categoryId: categoryId,
		});
		expect(results1[0]).toBeDefined();
		expect(results1[0]?.total).toBe(9.5);
		expect(results1[0]?.scores.length).toBe(1);

		// 3. Check results for Competition 2 - SHOULD BE EMPTY OR 0
		const results2 = await t.query(api.results.categoryResults, {
			competitionId: competition2Id,
			categoryId: categoryId,
		});

		// If the bug exists, results2[0].total will be 9.5 because it picks up the score from Competition 1
		expect(results2[0]).toBeDefined();
		expect(results2[0]?.scores.length).toBe(0);
		expect(results2[0]?.total).toBe(0);
	});
});
