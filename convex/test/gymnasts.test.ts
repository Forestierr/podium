import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("gymnasts and categories", () => {
	let t: ReturnType<typeof convexTest>;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let competitionId: Id<"competition">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			clubId = await ctx.db.insert("club", {
				name: "Test Club",
				email: "test@club.com",
				password: "password",
			});
			competitionId = await ctx.db.insert("competition", {
				name: "Test Competition",
				location: "Test Location",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Test Region",
				type: "Test Type",
			});
		});
	});

	describe("categories", () => {
		it("should create, list, and update categories", async () => {
			const id = await t
				.withIdentity({ subject: adminId })
				.mutation(api.category.createCategory, {
					name: "P1",
					gender: "M",
				});

			const categories = await t.query(api.category.listCategory, {});
			expect(categories.length).toBe(1);
			expect(categories[0]?.name).toBe("P1");

			await t
				.withIdentity({ subject: adminId })
				.mutation(api.category.updateCategory, {
					id,
					name: "P2",
					gender: "M",
				});

			const updated = await t.query(api.category.getCategory, { id });
			expect(updated?.name).toBe("P2");
		});
	});

	describe("gymnasts", () => {
		beforeEach(async () => {
			await t.run(async (ctx) => {
				categoryId = await ctx.db.insert("category", {
					name: "P1",
					gender: "M",
				});
			});
		});

		it("should create, list, update and delete gymnasts", async () => {
			const gymnastId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.createGymnast, {
					firstName: "John",
					lastName: "Doe",
					birthYear: "2010",
					gender: "M",
					clubId,
					categoryId,
				});

			const gymnasts = await t.query(api.gymnast.listGymnasts, {});
			expect(gymnasts.length).toBe(1);
			expect(gymnasts[0]?.firstName).toBe("John");
			expect(gymnasts[0]?.clubName).toBe("Test Club");
			expect(gymnasts[0]?.categoryName).toBe("P1");

			await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.updateGymnast, {
					id: gymnastId,
					firstName: "Johnny",
					lastName: "Doe",
					birthYear: "2010",
					gender: "M",
					clubId,
					categoryId,
				});

			const updatedGymnasts = await t
				.withIdentity({ subject: adminId })
				.query(api.gymnast.listGymnasts, {});
			expect(updatedGymnasts[0]?.firstName).toBe("Johnny");

			await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.deleteGymnast, { id: gymnastId });
			const emptyGymnasts = await t
				.withIdentity({ subject: adminId })
				.query(api.gymnast.listGymnasts, {});
			expect(emptyGymnasts.length).toBe(0);
		});

		it("should handle gymnast competition registration", async () => {
			const gymnastId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.createGymnast, {
					firstName: "Jane",
					lastName: "Doe",
					birthYear: "2012",
					gender: "F",
					clubId,
					categoryId,
				});

			// Add to competition
			await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.addGymnastToCompetition, {
					gymnastId,
					competitionId,
				});

			// Verify participant entry
			await t.run(async (ctx) => {
				const clubComp = await ctx.db
					.query("clubCompetition")
					.filter((q) => q.eq(q.field("competitionId"), competitionId))
					.first();
				expect(clubComp).not.toBeNull();

				const participant = await ctx.db
					.query("participant")
					.filter((q) => q.eq(q.field("gymnastId"), gymnastId))
					.first();
				expect(participant).not.toBeNull();
				expect(participant?.clubCompetitionId).toBe(clubComp?._id);
			});

			// Remove from competition
			await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.removeGymnastFromCompetition, {
					gymnastId,
					competitionId,
				});

			// Verify participant removal
			await t.run(async (ctx) => {
				const participant = await ctx.db
					.query("participant")
					.filter((q) => q.eq(q.field("gymnastId"), gymnastId))
					.first();
				expect(participant).toBeNull();
			});
		});

		it("should hide unpublished competition results from public but show to admin", async () => {
			const gymnastId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.gymnast.createGymnast, {
					firstName: "Secret",
					lastName: "Gymnast",
					birthYear: "2015",
					gender: "M",
					clubId,
					categoryId,
				});

			// Setup score and panel
			await t.run(async (ctx) => {
				const panelId = await ctx.db.insert("judgePanel", {
					apparatus: "SOL",
					competitionId,
					judgesId: [],
				});

				const turnusId = await ctx.db.insert("turnus", {
					competitionId,
					date: "2024-05-01",
					startTime: 1000,
					endTime: 2000,
					side: "A",
					judgePanelsId: [panelId],
				});

				await ctx.db.insert("group", {
					apparatusCurrent: "SOL",
					apparatusStart: "SOL",
					turnusId,
					gymnastsId: [gymnastId],
				});

				await ctx.db.insert("score", {
					gymnastId,
					judgesPanelId: panelId,
					score1: 9.0,
					score2: 9.2,
					average: 9.1,
					validated: true,
				});

				// Create result status (not final)
				await ctx.db.insert("result", {
					competitionId,
					categoryId,
					checked: false,
					final: false,
				});
			});

			// 1. Query as public (no identity) - should have no competitionStats
			const publicDetails = await t.query(api.gymnast.getGymnastDetails, {
				gymnastId,
			});
			expect(publicDetails?.competitionStats.length).toBe(0);

			// 2. Query as admin - should have competitionStats
			const adminDetails = await t
				.withIdentity({ subject: adminId })
				.query(api.gymnast.getGymnastDetails, { gymnastId });
			expect(adminDetails?.competitionStats.length).toBe(1);
			expect(adminDetails?.competitionStats[0]?.total).toBe(9.1);

			// 3. Publish results
			await t.run(async (ctx) => {
				const res = await ctx.db
					.query("result")
					.withIndex("by_competition_and_category", (q) =>
						q.eq("competitionId", competitionId).eq("categoryId", categoryId),
					)
					.unique();
				if (res) await ctx.db.patch(res._id, { final: true });
			});

			// 4. Query as public again - should now have competitionStats
			const finalPublicDetails = await t.query(api.gymnast.getGymnastDetails, {
				gymnastId,
			});
			expect(finalPublicDetails?.competitionStats.length).toBe(1);
		});
	});
});
