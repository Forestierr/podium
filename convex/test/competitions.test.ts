import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";

let t: ReturnType<typeof convexTest>;
let mockCompetitionId: Id<"competition">;
let ctx: any;

beforeEach(async () => {
	t = convexTest(schema);

	// Compétition
	mockCompetitionId = await t.mutation(api.competitions.createCompetition, {
		name: "Compétition 1",
		location: "Paris",
		startDate: "2025-08-01",
		endDate: "2025-08-02",
		region: "IDF",
		type: "National",
	});

	// Compétitions 2
	await t.mutation(api.competitions.createCompetition, {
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
			startDate: "2025-08-01",
			endDate: "2025-08-02",
			region: "IDF",
			type: "National",
		});
	});
});

describe("deleteCompetition", () => {
	it("should delete a competition", async () => {
		const competition = await t.mutation(api.competitions.deleteCompetition, {
			competitionId: mockCompetitionId,
		});
		expect(competition).toBe(true);
	});
});

describe("competitions", () => {
	it("should return a list of competitions", async () => {
		const competitions = await t.query(api.competitions.listCompetitions, {});
		expect(Array.isArray(competitions)).toBe(true);
		expect(competitions.length).toBe(2);
		expect(competitions[0]?.name).toBe("Compétition 1");
		expect(competitions[1]?.name).toBe("Compétition 2");
	});
});
