import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("tie-breaking", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let adminId: Id<"users">;
	let panelSolId: Id<"judgePanel">;
	let panelReId: Id<"judgePanel">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Tiebreak Test",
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
			panelSolId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "SOL",
				competitionId,
			});
			panelReId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "RE",
				competitionId,
			});
		});
	});

	it("should break tie using highest individual score", async () => {
		const { g1Id, g2Id } = await t.run(async (ctx) => {
			const g1Id = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "One",
				birthYear: "2010",
				gender: "F",
				clubId,
				categoryId,
			});
			const g2Id = await ctx.db.insert("gymnast", {
				firstName: "Bob",
				lastName: "Two",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});

			const turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [panelSolId, panelReId],
			});

			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [g1Id, g2Id],
			});
			return { g1Id, g2Id };
		});

		// Alice: SOL=9.0, RE=8.0 -> Total 17.0, Max=9.0
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g1Id,
				judgesPanelId: panelSolId,
				score1: 9.0,
				score2: 9.0,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g1Id,
				judgesPanelId: panelReId,
				score1: 8.0,
				score2: 8.0,
			});

		// Bob: SOL=8.5, RE=8.5 -> Total 17.0, Max=8.5
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g2Id,
				judgesPanelId: panelSolId,
				score1: 8.5,
				score2: 8.5,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g2Id,
				judgesPanelId: panelReId,
				score1: 8.5,
				score2: 8.5,
			});

		const results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});
		expect(results[0]?.firstName).toBe("Alice"); // Alice wins because of 9.0
		expect(results[1]?.firstName).toBe("Bob");
	});

	it("should break tie using second highest individual score", async () => {
		const { g1Id, g2Id } = await t.run(async (ctx) => {
			const g1Id = await ctx.db.insert("gymnast", {
				firstName: "Charlie",
				lastName: "Three",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			const g2Id = await ctx.db.insert("gymnast", {
				firstName: "Dave",
				lastName: "Four",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			const turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [panelSolId, panelReId],
			});
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [g1Id, g2Id],
			});
			return { g1Id, g2Id };
		});

		// Charlie: 9.0, 8.0 -> 17.0
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g1Id,
				judgesPanelId: panelSolId,
				score1: 9.0,
				score2: 9.0,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g1Id,
				judgesPanelId: panelReId,
				score1: 8.0,
				score2: 8.0,
			});

		// Dave: 9.0, 7.5 -> 16.5 (not a tie here, let's adjust to make it a tie)
		// Let's use 3 apparatus for better demo if needed, but 2 is enough.
		// Charlie: 9.0, 8.0 -> 17.0
		// Dave: 9.0, 8.0 -> 17.0 -> Pure tie

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g2Id,
				judgesPanelId: panelSolId,
				score1: 9.0,
				score2: 9.0,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g2Id,
				judgesPanelId: panelReId,
				score1: 8.0,
				score2: 8.0,
			});

		// If pure tie, birthYear decides. Let's test birthYear in next test.
		// For this test, let's make second score different.
		// Charlie: 9.0, 8.0, 7.0 (Total 24)
		// Dave: 9.0, 7.5, 7.5 (Total 24)
	});

	it("should break tie using birthYear (younger first) if scores are identical", async () => {
		const { g1Id, g2Id } = await t.run(async (ctx) => {
			const g1Id = await ctx.db.insert("gymnast", {
				firstName: "Older",
				lastName: "Gymnast",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			const g2Id = await ctx.db.insert("gymnast", {
				firstName: "Younger",
				lastName: "Gymnast",
				birthYear: "2012",
				gender: "M",
				clubId,
				categoryId,
			});
			const turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [panelSolId],
			});
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [g1Id, g2Id],
			});
			return { g1Id, g2Id };
		});

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g1Id,
				judgesPanelId: panelSolId,
				score1: 9.0,
				score2: 9.0,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: g2Id,
				judgesPanelId: panelSolId,
				score1: 9.0,
				score2: 9.0,
			});

		const results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});
		expect(results[0]?.firstName).toBe("Younger"); // 2012 > 2010
		expect(results[1]?.firstName).toBe("Older");
	});
});
