import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("Vault (ST) Scores Logic", () => {
	let t: ReturnType<typeof convexTest>;
	let clubId: Id<"club">;
	let gymnastC5Id: Id<"gymnast">;
	let gymnastC6Id: Id<"gymnast">;
	let judgePanelId: Id<"judgePanel">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			const competitionId = await ctx.db.insert("competition", {
				name: "Vault Test Comp",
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
			const categoryC5Id = await ctx.db.insert("category", {
				name: "C5",
				gender: "M",
			});
			const categoryC6Id = await ctx.db.insert("category", {
				name: "C6",
				gender: "M",
			});

			gymnastC5Id = await ctx.db.insert("gymnast", {
				firstName: "John",
				lastName: "Doe",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId: categoryC5Id,
			});

			gymnastC6Id = await ctx.db.insert("gymnast", {
				firstName: "Jane",
				lastName: "Doe",
				birthYear: "2008",
				gender: "M",
				clubId,
				categoryId: categoryC6Id,
			});

			judgePanelId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "ST",
				competitionId,
			});
		});
	});

	it("should calculate BEST of 2 vaults for C5", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastC5Id,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.5,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId: gymnastC5Id,
			judgesPanelId: judgePanelId,
		});

		expect(score?.average).toBe(9.5); // Max of 9.0 and 9.5
	});

	it("should allow only one vault for C5 and use it as average", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastC5Id,
				judgesPanelId: judgePanelId,
				score1: 9.2,
				score2: 0,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId: gymnastC5Id,
			judgesPanelId: judgePanelId,
		});

		expect(score?.average).toBe(9.2); // Max of 9.2 and 0
	});

	it("should calculate AVERAGE of 2 vaults for C6", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastC6Id,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.5,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId: gymnastC6Id,
			judgesPanelId: judgePanelId,
		});

		expect(score?.average).toBe(9.25); // Average of 9.0 and 9.5
	});

	it("should calculate average with one valid score for C6 if the other is 0", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnastC6Id,
				judgesPanelId: judgePanelId,
				score1: 9.1,
				score2: 0,
			});

		const score = await t.query(api.scores.getScoreForGymnastAndPanel, {
			gymnastId: gymnastC6Id,
			judgesPanelId: judgePanelId,
		});

		// For C6-C7, if one score is 0, it means it hasn't been entered, so average is just the first score
		expect(score?.average).toBe(9.1);
	});
});
