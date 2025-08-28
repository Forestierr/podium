import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";

let t: ReturnType<typeof convexTest>;
let mockCompetitionId: Id<"competition">;

beforeEach(async () => {
	t = convexTest(schema);

	// Competiton
	mockCompetitionId = await t.mutation(api.competitions.createCompetition, {
		name: "Test",
		location: "Paris",
		startDate: "2025-08-01",
		endDate: "2025-08-02",
		region: "IDF",
		type: "National",
	});

	// Judge

	// Judge Panel

	// Add gymnastes, scores, ...
});

describe("liveResult", () => {
	it("should return 1 live result for a competition", async () => {
		// TODO
		expect(true).toBe(true);
	});
});
