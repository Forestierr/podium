import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

let t: ReturnType<typeof convexTest>;
let mockCompetitionId: Id<"competition">;
let mockCompetition2Id: Id<"competition">;
let adminId: Id<"users">;

beforeEach(async () => {
	t = convexTest(schema);
	adminId = await setupTestUser(t, "admin");

	// Competiton 1
	mockCompetitionId = await t
		.withIdentity({ subject: adminId })
		.mutation(api.competitions.createCompetition, {
			name: "Compétition 1",
			location: "Paris",
			startDate: "2025-08-01",
			endDate: "2025-08-02",
			region: "IDF",
			type: "National",
		});

	// Competiton 2
	mockCompetition2Id = await t
		.withIdentity({ subject: adminId })
		.mutation(api.competitions.createCompetition, {
			name: "Compétition 2",
			location: "Lyon",
			startDate: "2025-08-03",
			endDate: "2025-08-04",
			region: "Auvergne-Rhône-Alpes",
			type: "National",
		});
});

describe("createCompetition", () => {
	it("should create a competition", async () => {
		const competition = await t.query(api.competitions.getCompetition, {
			competitionId: mockCompetitionId,
		});

		expect(competition).toBeDefined();
		expect(competition).toMatchObject({
			name: "Compétition 1",
			location: "Paris",
		});
	});
});

describe("deleteCompetition", () => {
	it("should delete a competition", async () => {
		const competition = await t
			.withIdentity({ subject: adminId })
			.mutation(api.competitions.deleteCompetition, {
				competitionId: mockCompetitionId,
			});
		expect(competition).toBe(true);

		// Check that the second competition is still there
		const listCompetitions = await t
			.withIdentity({ subject: adminId })
			.query(api.competitions.listCompetitions, {});
		expect(Array.isArray(listCompetitions)).toBe(true);
		expect(listCompetitions.length).toBe(1);
		expect(listCompetitions[0]?.name).toBe("Compétition 2");
	});
});

describe("competitions", () => {
	it("should return a list of competitions", async () => {
		const competitions = await t
			.withIdentity({ subject: adminId })
			.query(api.competitions.listCompetitions, {});
		expect(Array.isArray(competitions)).toBe(true);
		expect(competitions.length).toBe(2);
		expect(competitions[0]?.name).toBe("Compétition 1");
		expect(competitions[1]?.name).toBe("Compétition 2");
	});

	it("should update a competition", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.competitions.updateCompetition, {
				id: mockCompetitionId,
				name: "Updated Name",
				location: "Updated Location",
				startDate: "2025-08-01",
				endDate: "2025-08-02",
				region: "IDF",
				type: "National",
			});

		const competition = await t.query(api.competitions.getCompetition, {
			competitionId: mockCompetitionId,
		});
		expect(competition?.name).toBe("Updated Name");
	});

	it("should validate all scores in a competition", async () => {
		await t.run(async (ctx) => {
			const turnusId = await ctx.db.insert("turnus", {
				competitionId: mockCompetitionId,
				date: "2025-08-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [],
			});
			const groupId = await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [],
			});
			// In a real scenario we would have gymnasts and scores
		});

		const result = await t
			.withIdentity({ subject: adminId })
			.mutation(api.competitions.validateAll, {
				competitionId: mockCompetitionId,
			});
		expect(result).toBe(true);
	});
});
