import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("turnus", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let gymnastId: Id<"gymnast">;
	let judgePanel1Id: Id<"judgePanel">;
	let judgePanel2Id: Id<"judgePanel">;
	let turnusId: Id<"turnus">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Rotation Test",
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
			categoryId = await ctx.db.insert("category", {
				name: "P1",
				gender: "M",
			});
			gymnastId = await ctx.db.insert("gymnast", {
				firstName: "John",
				lastName: "Doe",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			// Apparatus order: RE, SOL, AB, ST, BP
			judgePanel1Id = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "SOL",
				competitionId,
			});
			judgePanel2Id = await ctx.db.insert("judgePanel", {
				judgesId: [],
				apparatus: "RE",
				competitionId,
			});
			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [judgePanel1Id, judgePanel2Id],
				rotationIndex: 0,
			});
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnastId],
			});
		});
	});

	it("should not rotate if scores are missing", async () => {
		// No scores added yet
		await t.run(async (ctx) => {
			const { internalRotateIfComplete } = await import("../turnus");
			// @ts-ignore - internalRotateIfComplete expects MutationCtx but convex-test ctx is slightly different in type
			await internalRotateIfComplete(ctx, turnusId);
		});

		const turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.rotationIndex).toBe(0);
		expect(turnus?.isFinished).toBeFalsy();
	});

	it("should rotate when all scores for current rotation are present", async () => {
		// Add score for the only gymnast in the only group at the current apparatus (SOL)
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanel1Id,
				score1: 9.0,
				score2: 9.0,
			});

		// upsertGymnastScore calls internalRotateIfComplete automatically
		const turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.rotationIndex).toBe(1);

		const groups = await t.run(async (ctx) =>
			ctx.db
				.query("group")
				.filter((q) => q.eq(q.field("turnusId"), turnusId))
				.collect(),
		);
		expect(groups[0]?.apparatusCurrent).toBe("RE");
	});

	it("should mark turnus as finished after all rotations", async () => {
		// 1st rotation: SOL
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanel1Id,
				score1: 9.0,
				score2: 9.0,
			});

		// 2nd rotation: RE
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId,
				judgesPanelId: judgePanel2Id,
				score1: 9.5,
				score2: 9.5,
			});

		const turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.isFinished).toBe(true);
	});

	it("should update and delete a turnus", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.updateTurnus, {
				id: turnusId,
				side: "B",
			});

		let turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.side).toBe("B");

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.deleteTurnus, { turnusId });
		turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus).toBeNull();
	});

	it("should return the correct turnus status", async () => {
		const status = await t.query(api.turnus.getTurnusStatus, { turnusId });
		expect(status?.status).toHaveLength(2);
		expect(status?.isFinished).toBe(false);

		// One apparatus (SOL) has one gymnast assigned, 0 scored
		const solStatus = status?.status.find((s) => s.apparatus === "SOL");
		expect(solStatus?.total).toBe(1);
		expect(solStatus?.scored).toBe(0);
	});

	it("should manual rotate a turnus", async () => {
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.turnus.rotateTurnus, { turnusId });

		const turnus = await t.run(async (ctx) => await ctx.db.get(turnusId));
		expect(turnus?.rotationIndex).toBe(1);
	});
});
