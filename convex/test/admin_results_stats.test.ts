import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("admin results stats bug", () => {
	it("should correctly calculate completion stats for mixed gender turnus", async () => {
		const t = convexTest(schema);
		const adminId = await setupTestUser(t, "admin");

		let competitionId = "" as Id<"competition">;
		let catGirlId = "" as Id<"category">;
		let catBoyId = "" as Id<"category">;
		let gymnastGirlId = "" as Id<"gymnast">;
		let panelGirlId = "" as Id<"judgePanel">;
		let panelBoyId = "" as Id<"judgePanel">;

		await t.run(async (ctx) => {
			catGirlId = await ctx.db.insert("category", {
				name: "P1 Filles",
				gender: "F",
			});
			catBoyId = await ctx.db.insert("category", {
				name: "P1 Garçons",
				gender: "M",
			});

			const clubId = await ctx.db.insert("club", {
				name: "FSG Lausanne",
				email: "fsg@lausanne.ch",
				password: "password",
			});

			gymnastGirlId = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "Smith",
				birthYear: "2015",
				gender: "F",
				clubId,
				categoryId: catGirlId,
			});

			competitionId = await ctx.db.insert("competition", {
				name: "Mixed Comp",
				location: "Lausanne",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
			});

			panelGirlId = await ctx.db.insert("judgePanel", {
				apparatus: "AB", // Only for girls
				judgesId: [adminId],
				competitionId,
			});

			panelBoyId = await ctx.db.insert("judgePanel", {
				apparatus: "BP", // Only for boys
				judgesId: [adminId],
				competitionId,
			});

			const turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [panelGirlId, panelBoyId], // Mixed turnus
			});

			// Group for girls
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "AB",
				apparatusCurrent: "AB",
				gymnastsId: [gymnastGirlId],
			});

			await ctx.db.insert("result", {
				competitionId,
				categoryId: catGirlId,
				checked: false,
				final: false,
			});
		});

		// 1. Give the girl her score for AB
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastGirlId,
				judgesPanelId: panelGirlId,
				score1: 9.5,
				score2: 9.5,
			});

		// 2. Check stats. Alice has 1/1 required scores (AB), but the turnus has 2 panels (AB, BP).
		// If the bug exists, fullyScoredGymnasts will be 0 because it expects 2 scores.
		const results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, {
				competitionId: competitionId,
			});
		const girlResult = results.find((r) => r.categoryId === catGirlId);

		expect(girlResult?.stats.totalGymnasts).toBe(1);
		// This is expected to FAIL with current logic (it will be 0)
		expect(girlResult?.stats.fullyScoredGymnasts).toBe(1);
	});
});
