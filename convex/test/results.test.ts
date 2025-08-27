import { describe, it, expect, vi, beforeEach } from "vitest";
import { liveResults } from "../results";
import type { Id } from "../_generated/dataModel";

const mockCompetitionId = "competition_456" as Id<"competition">;
let ctx: any;

beforeEach(() => {
  ctx = {
    db: {
      query: vi.fn().mockImplementation((collection) => {
        // Mock selon la collection demandée
        if (collection === "tournus") {
          return {
            withIndex: vi.fn().mockReturnValue({
              collect: vi.fn().mockResolvedValue([
                { 
                  _id: "tournus_1",
                  date: "2025-08-01",
                  startTime: "10:00",
                  endTime: "12:00",
                  side: "D",
                  competitionId: mockCompetitionId,
                  judgePanelsId: ["jp1", "jp2"] 
                }
              ])
            })
          };
        }
        if (collection === "judge") {
          return {
            withIndex: vi.fn().mockReturnValue({
              collect: vi.fn().mockResolvedValue([
                { _id: "judge1", lastName: "Judge 1", firstName: "John" },
                { _id: "judge2", lastName: "Judge 2", firstName: "Jane" },
              ]),
            }),
          };
        }
        if (collection === "judgePanel") {
          return {
            withIndex: vi.fn().mockReturnValue({
              collect: vi.fn().mockResolvedValue([
                { 
                  _id: "jp1",
                  judgesId: ["judge1", "judge2"],
                  apparatus: "SOL"
                }
              ])
            })
          };
        }
        if (collection === "score") {
          return {
            withIndex: vi.fn().mockReturnValue({
              take: vi.fn().mockResolvedValue([
                { average: 9.6, _id: "score1", judgesPanelId: "jp1", gymnastId: "g1", score1: 9.5, score2: 9.7, _creationTime: 1756289434282.1003 },
                { average: 9.8, _id: "score2", judgesPanelId: "jp2", gymnastId: "g2", score1: 9.7, score2: 9.9, _creationTime: 1756289434283.1003 }
              ])
            })
          };
        }
        return {};
      }),
    },
  };
});

describe("liveResults", () => {
  it("should return 1 live results for a competition", async () => {
    const result = await liveResults(ctx, { competitionId: mockCompetitionId, numberOfResults: 2 });
    expect(ctx.db.query).toHaveBeenCalled();
    expect(result.length).toBe(2);
    expect(result[0].average).toBe(9.8);
    expect(result[1].average).toBe(9.6);
    expect(result[1]._creationTime).toBeLessThanOrEqual(result[0]._creationTime);
  });
});