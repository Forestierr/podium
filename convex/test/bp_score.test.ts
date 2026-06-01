import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("bug reproduction: missing BP scores for boys", () => {
	it("should return BP scores in the result query for boys", async () => {
		const t = convexTest(schema);
		const adminId = await setupTestUser(t, "admin");

		let competitionId = "" as Id<"competition">;
		let gymnastId = "" as Id<"gymnast">;
		let judgePanelBPId = "" as Id<"judgePanel">;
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
				firstName: "Bob",
				lastName: "Jones",
				birthYear: "2015",
				gender: "M",
				clubId,
				categoryId,
			});

			competitionId = await ctx.db.insert("competition", {
				name: "Test Comp",
				location: "Lausanne",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
			});

			judgePanelBPId = await ctx.db.insert("judgePanel", {
				judgesId: [adminId],
				apparatus: "BP",
				competitionId,
			});

			const turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanelBPId],
			});

			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "BP",
				apparatusCurrent: "BP",
				gymnastsId: [gymnastId],
			});

			await ctx.db.insert("result", {
				competitionId,
				categoryId,
				checked: true,
				final: true,
			});
		});

		// Add BP score
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastId,
				judgesPanelId: judgePanelBPId,
				score1: 9.5,
				score2: 9.5,
			});

		// Check results
		const allResults = await t.query(api.results.allResults, {
			competitionId: competitionId,
		});

		const boyResults = allResults.find((r) => r.category?._id === categoryId);
		expect(boyResults).toBeDefined();
		const bob = boyResults?.results[0];
		expect(bob).toBeDefined();

		const bpScore = bob?.scores.find((s) => s.apparatus === "BP");
		expect(bpScore).toBeDefined();
		expect(bpScore?.average).toBe(9.5);
	});
});
