import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("results", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let gymnast1Id: Id<"gymnast">;
	let gymnast2Id: Id<"gymnast">;
	let judgePanelId: Id<"judgePanel">;
	let turnusId: Id<"turnus">;
	let groupId: Id<"group">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Test Competition",
				location: "Lausanne",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
			});
			clubId = await ctx.db.insert("club", {
				name: "FSG Lausanne",
				email: "fsg@lausanne.ch",
				password: "password",
			});
			categoryId = await ctx.db.insert("category", {
				name: "P1",
				gender: "M",
			});
			gymnast1Id = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "Smith",
				birthYear: "2015",
				gender: "F",
				clubId,
				categoryId,
			});
			gymnast2Id = await ctx.db.insert("gymnast", {
				firstName: "Bob",
				lastName: "Jones",
				birthYear: "2015",
				gender: "M",
				clubId,
				categoryId,
			});
			judgePanelId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "SOL",
				competitionId,
			});
			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanelId],
			});
			groupId = await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnast1Id, gymnast2Id],
			});
		});
	});

	it("should generate results entries for categories", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.generateResults, { competitionId });

		const results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results.length).toBe(1);
		expect(results[0]?.categoryId).toBe(categoryId);
	});

	it("should calculate category results with ranks", async () => {
		// Gymnast 1 gets 9.5
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast1Id,
				judgesPanelId: judgePanelId,
				score1: 9.5,
				score2: 9.5,
			});

		// Gymnast 2 gets 9.8
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast2Id,
				judgesPanelId: judgePanelId,
				score1: 9.8,
				score2: 9.8,
			});

		const results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});

		expect(results.length).toBe(2);
		// Bob should be 1st because 9.8 > 9.5
		expect(results[0]?.firstName).toBe("Bob");
		expect(results[0]?.rank).toBe(1);
		expect(results[0]?.total).toBe(9.8);

		// Alice should be 2nd
		expect(results[1]?.firstName).toBe("Alice");
		expect(results[1]?.rank).toBe(2);
		expect(results[1]?.total).toBe(9.5);
	});

	it("should correctly handle score updates for ranking", async () => {
		// Alice gets 9.5
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast1Id,
				judgesPanelId: judgePanelId,
				score1: 9.5,
				score2: 9.5,
			});

		// Bob gets 9.0
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast2Id,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.0,
			});

		let results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});
		expect(results[0]?.firstName).toBe("Alice");

		// Bob improves to 9.7
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast2Id,
				judgesPanelId: judgePanelId,
				score1: 9.7,
				score2: 9.7,
			});

		results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});
		expect(results[0]?.firstName).toBe("Bob");
		expect(results[0]?.total).toBe(9.7);
	});

	it("should not duplicate gymnasts if they are in multiple groups", async () => {
		// Add another group with the same gymnast
		await t.run(async (ctx) => {
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnast1Id],
			});
		});

		const results = await t.query(api.results.categoryResults, {
			competitionId,
			categoryId,
		});

		// Should still be only 2 gymnasts even if gymnast1 is in two groups
		expect(results.length).toBe(2);
	});

	it("should return isProvisional: true if results are not checked, and isUnpublished if checked but not final", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.generateResults, { competitionId });

		const exportData = await t
			.withIdentity({ subject: adminId })
			.query(api.results.allResultsForExport, {
				competitionId,
			});
		expect(exportData.isProvisional).toBe(true);
		expect(exportData.isUnpublished).toBe(false);

		// Validate but not final
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.validateCategoryResults, {
				competitionId,
				categoryId,
			});

		const exportData2 = await t
			.withIdentity({ subject: adminId })
			.query(api.results.allResultsForExport, {
				competitionId,
			});
		expect(exportData2.isProvisional).toBe(false);
		expect(exportData2.isUnpublished).toBe(true);

		// Make final
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.publishCategoryResults, {
				competitionId,
				categoryId,
			});

		const exportData3 = await t
			.withIdentity({ subject: adminId })
			.query(api.results.allResultsForExport, {
				competitionId,
			});
		expect(exportData3.isProvisional).toBe(false);
		expect(exportData3.isUnpublished).toBe(false);
	});

	it("should batch validate and batch publish results", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.generateResults, { competitionId });

		// Batch validate
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.batchValidateResults, {
				competitionId,
				categoryIds: [categoryId],
			});

		let results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results[0]?.checked).toBe(true);

		// Batch publish
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.batchPublishResults, {
				competitionId,
				categoryIds: [categoryId],
			});

		results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results[0]?.final).toBe(true);
	});

	it("should unvalidate and unpublish results", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.generateResults, { competitionId });

		// Validate and publish first
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.validateCategoryResults, {
				competitionId,
				categoryId,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.publishCategoryResults, {
				competitionId,
				categoryId,
			});

		let results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results[0]?.checked).toBe(true);
		expect(results[0]?.final).toBe(true);

		// Unpublish
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.unpublishCategoryResults, {
				competitionId,
				categoryId,
			});

		results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results[0]?.checked).toBe(true);
		expect(results[0]?.final).toBe(false);

		// Unvalidate (should also unpublish if it was published, but here it's already unpublished)
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.results.unvalidateCategoryResults, {
				competitionId,
				categoryId,
			});

		results = await t
			.withIdentity({ subject: adminId })
			.query(api.results.listResults, { competitionId });
		expect(results[0]?.checked).toBe(false);
		expect(results[0]?.final).toBe(false);
	});
});
