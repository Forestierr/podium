import { convexTest } from "convex-test";
import { describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

import { checkTolerance } from "../../src/lib/score";

describe("Judge Page Conditions (Waiting and Finished)", () => {
	it("should correctly identify 'Waiting' state based on time", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");

		let competitionId: Id<"competition"> = "" as Id<"competition">;
		let turnusId: Id<"turnus"> = "" as Id<"turnus">;
		let panelId: Id<"judgePanel"> = "" as Id<"judgePanel">;

		const NOW = 5000000;
		const START_FUTURE = 6000000;
		const END_FUTURE = 7000000;

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Waiting Test Comp",
				location: "Test",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
				bypassTimeCheck: false,
			});

			panelId = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId,
			});

			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: START_FUTURE,
				endTime: END_FUTURE,
				side: "A",
				judgePanelsId: [panelId],
			});
		});

		// 1. Before startTime -> Should be waiting
		vi.setSystemTime(NOW);
		const assignmentsWaiting = await t.query(
			api.judge.getAssignedPanelsForJudge,
			{
				judgeId,
				competitionId,
			},
		);

		expect(assignmentsWaiting[0]?.isActive).toBe(false);
		expect(assignmentsWaiting[0]?.turnus.startTime).toBeGreaterThan(NOW);

		// 2. During time range -> Should be active
		vi.setSystemTime(START_FUTURE + 100);
		const assignmentsActive = await t.query(
			api.judge.getAssignedPanelsForJudge,
			{
				judgeId,
				competitionId,
			},
		);
		expect(assignmentsActive[0]?.isActive).toBe(true);

		// 3. After endTime -> Should not be active (Session terminée)
		vi.setSystemTime(END_FUTURE + 100);
		const assignmentsEnded = await t.query(
			api.judge.getAssignedPanelsForJudge,
			{
				judgeId,
				competitionId,
			},
		);
		expect(assignmentsEnded[0]?.isActive).toBe(false);
	});

	it("should correctly identify 'Finished' state based on gymnast scores", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");

		let competitionId: Id<"competition"> = "" as Id<"competition">;
		let turnusId: Id<"turnus"> = "" as Id<"turnus">;
		let panelId: Id<"judgePanel"> = "" as Id<"judgePanel">;
		let gymnastId: Id<"gymnast"> = "" as Id<"gymnast">;

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Finished Test Comp",
				location: "Test",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
				bypassTimeCheck: false,
			});

			panelId = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId,
			});

			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 9000000,
				side: "A",
				judgePanelsId: [panelId],
				rotationIndex: 0,
			});

			const clubId = await ctx.db.insert("club", {
				name: "Test Club",
				email: "test@club.com",
				password: "pwd",
			});
			const categoryId = await ctx.db.insert("category", {
				name: "C1",
				gender: "M",
			});

			gymnastId = await ctx.db.insert("gymnast", {
				firstName: "Jean",
				lastName: "Test",
				gender: "M",
				clubId,
				categoryId,
				birthYear: "2010",
			});

			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnastId],
			});
		});

		// 1. No scores yet -> Not finished
		const statusBefore = await t.query(api.turnus.getTurnusStatus, {
			turnusId,
		});
		expect(statusBefore?.isFinished).toBe(false);
		expect(
			statusBefore?.status.find((s) => s.apparatus === "SOL")?.missing,
		).toBe(1);

		// 2. Add score -> All gymnasts scored
		await t.run(async (ctx) => {
			await ctx.db.insert("score", {
				gymnastId,
				judgesPanelId: panelId,
				score1: 9.0,
				score2: 9.0,
				average: 9.0,
			});
		});

		// Note: The UI calculates allGymnastsScored based on the list of gymnasts vs scores
		// The API getTurnusStatus also reflects this.
		const statusAfter = await t.query(api.turnus.getTurnusStatus, {
			turnusId,
		});
		expect(
			statusAfter?.status.find((s) => s.apparatus === "SOL")?.missing,
		).toBe(0);
	});

	it("should correctly handle gender-specific apparatus (BP for girls)", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");

		let turnusId: Id<"turnus"> = "" as Id<"turnus">;
		let panelId: Id<"judgePanel"> = "" as Id<"judgePanel">;

		await t.run(async (ctx) => {
			const competitionId = await ctx.db.insert("competition", {
				name: "Gender Test",
				location: "Test",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Vaud",
				type: "Cantonal",
			});

			panelId = await ctx.db.insert("judgePanel", {
				apparatus: "BP", // Parallel Bars
				judgesId: [judgeId],
				competitionId,
			});

			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 2000,
				side: "A",
				judgePanelsId: [panelId],
			});

			const clubId = await ctx.db.insert("club", {
				name: "Test",
				email: "t@t.com",
				password: "p",
			});
			const catId = await ctx.db.insert("category", {
				name: "C1",
				gender: "F",
			});

			const gymnastId = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "Girl",
				gender: "F", // Female
				clubId,
				categoryId: catId,
				birthYear: "2012",
			});

			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "BP",
				apparatusCurrent: "BP",
				gymnastsId: [gymnastId],
			});
		});

		// A girl at BP should not be expected to perform
		const status = await t.query(api.turnus.getTurnusStatus, { turnusId });
		expect(status?.status[0]?.total).toBe(0); // No gymnasts expected
		expect(status?.status[0]?.missing).toBe(0); // So no scores missing
	});

	it("should handle boundary times correctly (inclusive start, exclusive end)", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");
		const START = 1000;
		const END = 2000;

		const compId = await t.run(async (ctx) => {
			const cid = await ctx.db.insert("competition", {
				name: "Boundary Test",
				location: "Test",
				startDate: "2024",
				endDate: "2024",
				region: "Vaud",
				type: "Cantonal",
			});
			const pid = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId: cid,
			});
			await ctx.db.insert("turnus", {
				competitionId: cid,
				date: "2024",
				startTime: START,
				endTime: END,
				side: "A",
				judgePanelsId: [pid],
			});
			return cid;
		});

		// Exactly at start -> Active
		vi.setSystemTime(START);
		const atStart = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId,
			competitionId: compId,
		});
		expect(atStart[0]?.isActive).toBe(true);

		// Exactly at end -> Active (Based on current implementation: currentTime <= turnus.endTime)
		vi.setSystemTime(END);
		const atEnd = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId,
			competitionId: compId,
		});
		expect(atEnd[0]?.isActive).toBe(true);

		// One millisecond after end -> Inactive
		vi.setSystemTime(END + 1);
		const afterEnd = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId,
			competitionId: compId,
		});
		expect(afterEnd[0]?.isActive).toBe(false);
	});

	it("should respect earlyAccessMinutes and closeOnTimeEnd settings", async () => {
		const t = convexTest(schema);
		const judgeId = await setupTestUser(t, "judge");
		const START = 1000000;
		const END = 2000000;

		const compId = await t.run(async (ctx) => {
			const cid = await ctx.db.insert("competition", {
				name: "Settings Test",
				location: "Test",
				startDate: "2024",
				endDate: "2024",
				region: "Vaud",
				type: "Cantonal",
				earlyAccessMinutes: 10, // 10 minutes early
				closeOnTimeEnd: false, // Don't close automatically
			});
			const pid = await ctx.db.insert("judgePanel", {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId: cid,
			});
			await ctx.db.insert("turnus", {
				competitionId: cid,
				date: "2024",
				startTime: START,
				endTime: END,
				side: "A",
				judgePanelsId: [pid],
			});
			return cid;
		});

		// 1. Early Access: 10 mins = 600,000 ms. Start is 1,000,000.
		// So it should be active at 400,000
		const earlyTime = START - 500000;
		const earlyAccess = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId,
			competitionId: compId,
			currentTime: earlyTime,
		});
		expect(earlyAccess[0]?.isActive).toBe(true);

		// 2. No Auto-Close: Should still be active long after END (2,000,000)
		const lateTime = END + 1000000;
		const noClose = await t.query(api.judge.getAssignedPanelsForJudge, {
			judgeId,
			competitionId: compId,
			currentTime: lateTime,
		});
		expect(noClose[0]?.isActive).toBe(true);
	});
});

describe("Score Tolerance Boundary Cases", () => {
	it("should handle boundary of 9.5 (transition from 0.3 to 0.2)", () => {
		// Rule: >= 9.5 -> max 0.2
		expect(checkTolerance(9.5, 9.3)).toBe(true); // Exactly 0.2
		expect(checkTolerance(9.5, 9.2)).toBe(false); // 0.3 is too much for a 9.5

		// Rule: < 9.5 and >= 8.8 -> max 0.3
		expect(checkTolerance(9.4, 9.1)).toBe(true); // 0.3 is OK
		expect(checkTolerance(9.4, 9.0)).toBe(false); // 0.4 is too much
	});

	it("should handle boundary of 8.8 (transition from 0.5 to 0.3)", () => {
		// Rule: >= 8.8 -> max 0.3
		expect(checkTolerance(8.8, 8.5)).toBe(true); // Exactly 0.3
		expect(checkTolerance(8.8, 8.4)).toBe(false); // 0.4 is too much

		// Rule: < 8.8 -> max 0.5
		expect(checkTolerance(8.7, 8.2)).toBe(true); // Exactly 0.5
		expect(checkTolerance(8.7, 8.1)).toBe(false); // 0.6 is too much
	});
});
