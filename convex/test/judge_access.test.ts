import { convexTest } from "convex-test";
import { describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("judge access bug", () => {
	it("should allow a judge to access both turnuses when they are assigned to consecutive ones", async () => {
		const t = convexTest(schema);
		const adminId = await setupTestUser(t, "admin");
		const judgeId = await setupTestUser(t, "judge");

		let competitionId = "" as Id<"competition">;
		let panel1Id = "" as Id<"judgePanel">;
		let panel2Id = "" as Id<"judgePanel">;
		let turnus1Id = "" as Id<"turnus">;
		let turnus2Id = "" as Id<"turnus">;

		const T1_START = 1000000;
		const T1_END = 2000000;
		const T2_START = 2000001;
		const T2_END = 3000000;

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Consecutive Turnus Comp",
				location: "Lausanne",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
				bypassTimeCheck: false,
			});

			panel1Id = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId,
			});

			panel2Id = await ctx.db.insert("judgePanel", {
				apparatus: "AB",
				judgesId: [judgeId],
				competitionId,
			});

			turnus1Id = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: T1_START,
				endTime: T1_END,
				side: "A",
				judgePanelsId: [panel1Id],
			});

			turnus2Id = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: T2_START,
				endTime: T2_END,
				side: "A",
				judgePanelsId: [panel2Id],
			});
		});

		// Mock time to Turnus 1
		vi.setSystemTime(T1_START + 500);
		const assignments1 = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId: judgeId,
			competitionId: competitionId,
		});
		expect(assignments1.length).toBe(2);
		expect(assignments1.find((a) => a.turnus._id === turnus1Id)?.isActive).toBe(
			true,
		);
		expect(assignments1.find((a) => a.turnus._id === turnus2Id)?.isActive).toBe(
			false,
		);

		// Mock time to Turnus 2
		vi.setSystemTime(T2_START + 500);
		const assignments2 = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId: judgeId,
			competitionId: competitionId,
		});
		expect(assignments2.find((a) => a.turnus._id === turnus1Id)?.isActive).toBe(
			false,
		);
		expect(assignments2.find((a) => a.turnus._id === turnus2Id)?.isActive).toBe(
			true,
		);

		// Test with bypassTimeCheck = true
		await t.run(async (ctx) => {
			await ctx.db.patch(competitionId, { bypassTimeCheck: true });
		});

		const assignmentsBypass = await t.query(
			api.judge.getAssignedPanelsForJudge,
			{
				judgeId: judgeId,
				competitionId: competitionId,
			},
		);

		expect(assignmentsBypass.every((a) => a.isActive)).toBe(true);
	});
});
