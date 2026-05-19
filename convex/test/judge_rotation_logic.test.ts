import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("Judge Rotation and Gender Filtering Logic", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let boy1Id: Id<"gymnast">;
	let boy2Id: Id<"gymnast">;
	let girl1Id: Id<"gymnast">;
	let judgePanelSOLId: Id<"judgePanel">;
	let judgePanelBPId: Id<"judgePanel">;
	let turnusId: Id<"turnus">;
	let adminId: Id<"users">;
	let groupId: Id<"group">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Rotation & Gender Test",
				location: "Location",
				startDate: "2026-05-12",
				endDate: "2026-05-13",
				region: "Vaud",
				type: "Cantonal",
			});
			clubId = await ctx.db.insert("club", {
				name: "Cully",
				email: "cully@gym.ch",
				password: "password",
			});
			categoryId = await ctx.db.insert("category", {
				name: "P1",
				gender: "M",
			});

			boy1Id = await ctx.db.insert("gymnast", {
				firstName: "Boy1",
				lastName: "Alpha",
				birthYear: "2015",
				gender: "M",
				clubId,
				categoryId,
			});
			boy2Id = await ctx.db.insert("gymnast", {
				firstName: "Boy2",
				lastName: "Beta",
				birthYear: "2015",
				gender: "M",
				clubId,
				categoryId,
			});
			girl1Id = await ctx.db.insert("gymnast", {
				firstName: "Girl1",
				lastName: "Gamma",
				birthYear: "2015",
				gender: "F",
				clubId,
				categoryId,
			});

			// Apparatus order in code: RE, SOL, AB, ST, BP
			// We choose SOL and BP for testing gender filter
			judgePanelSOLId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "SOL",
				competitionId,
			});
			judgePanelBPId = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "BP",
				competitionId,
			});

			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2026-05-12",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanelSOLId, judgePanelBPId],
				rotationIndex: 0,
			});

			groupId = await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [boy1Id, boy2Id, girl1Id],
			});
		});
	});

	it("should display all gymnasts at SOL in original order (Rotation 0)", async () => {
		const gymnasts = await t.query(api.turnus.getGymnastsForTurnus, {
			turnusId,
			apparatus: "SOL",
		});

		expect(gymnasts).toHaveLength(3);
		expect(gymnasts[0]?.firstName).toBe("Boy1");
		expect(gymnasts[1]?.firstName).toBe("Boy2");
		expect(gymnasts[2]?.firstName).toBe("Girl1");
	});

	it("should apply rotation logic (first becomes last) after manual rotation", async () => {
		// Manual rotate to Rotation 1
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.rotateTurnus, { turnusId });

		const turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.rotationIndex).toBe(1);

		const group = await t.run(async (ctx) => await ctx.db.get(groupId));
		expect(group?.apparatusCurrent).toBe("BP"); // Next in order after SOL is AB, then ST, then BP.
		// Wait, APPARATUS_ORDER = ["RE", "SOL", "AB", "ST", "BP"]
		// SOL -> AB -> ST -> BP.
		// If only SOL and BP are available, SOL -> BP.

		// At BP, only boys should perform, and the first (Boy1) should now be last.
		// Original: [Boy1, Boy2, Girl1]
		// Rotated (1 shift): [Boy2, Girl1, Boy1]
		// Filtered (BP = Boys only): [Boy2, Boy1]

		const gymnastsAtBP = await t.query(api.turnus.getGymnastsForTurnus, {
			turnusId,
			apparatus: "BP",
		});

		expect(gymnastsAtBP).toHaveLength(2);
		expect(gymnastsAtBP[0]?.firstName).toBe("Boy2");
		expect(gymnastsAtBP[1]?.firstName).toBe("Boy1");
	});

	it("should correctly handle gender filtering even if no rotation is applied", async () => {
		// At BP (Rotation 0 if group started at BP), only boys should appear
		await t.run(async (ctx) => {
			await ctx.db.patch(groupId, {
				apparatusStart: "BP",
				apparatusCurrent: "BP",
			});
		});

		const gymnastsAtBP = await t.query(api.turnus.getGymnastsForTurnus, {
			turnusId,
			apparatus: "BP",
		});

		expect(gymnastsAtBP).toHaveLength(2);
		expect(gymnastsAtBP.find((g) => g.firstName === "Girl1")).toBeUndefined();
	});

	it("should complete a full cycle and show correct rotation and filtering at each step", async () => {
		// Rotation 0: SOL -> [Boy1, Boy2, Girl1]
		let gymnasts = await t.query(api.turnus.getGymnastsForTurnus, {
			turnusId,
			apparatus: "SOL",
		});
		expect(gymnasts.map((g) => g.firstName)).toEqual(["Boy1", "Boy2", "Girl1"]);

		// Rotation 1: BP -> [Boy2, Boy1] (Girl1 filtered, Boy1 moved to end)
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.rotateTurnus, { turnusId });
		gymnasts = await t.query(api.turnus.getGymnastsForTurnus, {
			turnusId,
			apparatus: "BP",
		});
		expect(gymnasts.map((g) => g.firstName)).toEqual(["Boy2", "Boy1"]);

		let turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.rotationIndex).toBe(1);
		expect(turnus?.isFinished).toBeFalsy();

		// Move to final state
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.rotateTurnus, { turnusId });
		turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.isFinished).toBe(true);
	});

	it("should insert 0 scores for gymnasts missing them during manual rotation", async () => {
		// In Rotation 0 at SOL, we have Boy1, Boy2, Girl1.
		// None of them have scores yet.

		// Manually rotate
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.rotateTurnus, { turnusId });

		// Verify scores for SOL were inserted as 0
		const scoresSOL = await t.run(async (ctx) => {
			return await ctx.db
				.query("score")
				.filter((q) => q.eq(q.field("judgesPanelId"), judgePanelSOLId))
				.collect();
		});

		expect(scoresSOL).toHaveLength(3);
		for (const score of scoresSOL) {
			expect(score.score1).toBe(0);
			expect(score.score2).toBe(0);
			expect(score.average).toBe(0);
		}
	});
});
