import { describe, it, expect, vi, beforeEach } from "vitest";
import { createCompetition, deleteCompetition, competitions } from "../competitions";
import type { Id } from "../_generated/dataModel";

const mockCompetitionId = "competition_456" as Id<"competition">;

let ctx: any;

beforeEach(() => {
  ctx = {
    db: {
      insert: vi.fn().mockResolvedValue({ _id: mockCompetitionId }),
      delete: vi.fn().mockResolvedValue(true),
      query: vi.fn().mockReturnValue({
        collect: vi.fn().mockResolvedValue([
          { _id: "1", name: "Compétition 1" },
          { _id: "2", name: "Compétition 2" },
        ]),
      }),
    },
  };
});

describe("createCompetition", () => {
  it("should create a competition", async () => {
    const result = await createCompetition(ctx, {
      name: "Test",
      location: "Paris",
      startDate: "2025-08-01",
      endDate: "2025-08-02",
      region: "IDF",
      type: "National",
    });
    expect(ctx.db.insert).toHaveBeenCalled();
    expect(result._id).toBe(mockCompetitionId);
  });
});

describe("deleteCompetition", () => {
  it("should delete a competition", async () => {
    const result = await deleteCompetition(ctx, { competitionId: mockCompetitionId });
    expect(ctx.db.delete).toHaveBeenCalledWith(mockCompetitionId);
    expect(result).toBe(true);
  });
});

describe("competitions", () => {
  it("should return a list of competitions", async () => {
    const result = await competitions(ctx);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0].name).toBe("Compétition 1");
    expect(result[1].name).toBe("Compétition 2");
  });
});
