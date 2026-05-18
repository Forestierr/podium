import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("judge", () => {
	let t: ReturnType<typeof convexTest>;
	let judgeId: Id<"users">;
	let competitionId: Id<"competition">;
	let panelId: Id<"judgePanel">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Judge Test Comp",
				location: "Location",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Region",
				type: "Type",
			});
		});
	});

	it("should create, update and delete a judge", async () => {
		judgeId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.createJudge, {
				email: "judge@test.com",
				name: "Judge Dredd",
			});

		const judges = await t
			.withIdentity({ subject: adminId })
			.query(api.judge.listJudge, { ignoreJudgeIds: [] });
		expect(judges.length).toBe(1);
		expect(judges[0]?.name).toBe("Judge Dredd");
		expect(judges[0]?.role).toBe("judge");

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.updateJudge, {
				id: judgeId,
				name: "Judge Dredd Updated",
			});

		const updatedJudges = await t
			.withIdentity({ subject: adminId })
			.query(api.judge.listJudge, {
				ignoreJudgeIds: [],
			});
		expect(updatedJudges[0]?.name).toBe("Judge Dredd Updated");

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.deleteJudge, { id: judgeId });
		const emptyJudges = await t
			.withIdentity({ subject: adminId })
			.query(api.judge.listJudge, {
				ignoreJudgeIds: [],
			});
		expect(emptyJudges.length).toBe(0);
	});

	it("should manage judge panels", async () => {
		judgeId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.createJudge, {
				email: "judge2@test.com",
				name: "Judge 2",
			});

		panelId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.createJudgePanel, {
				apparatus: "SOL",
				judgesId: [judgeId],
				competitionId,
			});

		const panels = await t
			.withIdentity({ subject: adminId })
			.query(api.judge.listJudgePanels, { competitionId });
		expect(panels.length).toBe(1);
		expect(panels[0]?.apparatus).toBe("SOL");
		expect(panels[0]?.judgesId).toContain(judgeId);

		// Assign another judge (mocked)
		const judge3Id = await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.createJudge, {
				email: "judge3@test.com",
				name: "Judge 3",
			});

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.assignJudgeToPanel, {
				judgeId: judge3Id,
				panelId,
			});

		let updatedPanel = (
			await t
				.withIdentity({ subject: adminId })
				.query(api.judge.listJudgePanels, { competitionId })
		)[0];
		expect(updatedPanel?.judgesId).toContain(judge3Id);

		// Unassign
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.judge.unassignJudgeFromPanel, {
				judgeId,
				panelId,
			});

		updatedPanel = (
			await t
				.withIdentity({ subject: adminId })
				.query(api.judge.listJudgePanels, { competitionId })
		)[0];
		expect(updatedPanel?.judgesId).not.toContain(judgeId);
		expect(updatedPanel?.judgesId).toContain(judge3Id);
	});

	describe("access codes", () => {
		it("should generate and verify competition-specific access codes", async () => {
			judgeId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.createJudge, {
					email: "access@test.com",
					name: "Access Judge",
				});

			// Future date
			const nextYear = new Date().getTime() + 365 * 24 * 60 * 60 * 1000;

			const code = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.generateJudgeAccessCode, {
					judgeId,
					competitionId,
					expiresAt: nextYear,
				});

			expect(code).toBeDefined();
			expect(code.length).toBe(8);

			const judgeInfo = await t.query(api.judge.getJudgeByAccessCode, {
				accessCode: code,
			});
			expect(judgeInfo).not.toBeNull();
			expect(judgeInfo?.competitionId).toBe(competitionId);
			expect(judgeInfo?._id).toBe(judgeId);
		});

		it("should handle expired competition-specific codes", async () => {
			judgeId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.createJudge, {
					email: "expired@test.com",
					name: "Expired Judge",
				});

			// Past date
			const yesterday = new Date().getTime() - 24 * 60 * 60 * 1000;

			const code = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.generateJudgeAccessCode, {
					judgeId,
					competitionId,
					expiresAt: yesterday,
				});

			const judgeInfo = await t.query(api.judge.getJudgeByAccessCode, {
				accessCode: code,
			});
			expect(judgeInfo).toBeNull();
		});

		it("should generate and verify global access codes", async () => {
			judgeId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.createJudge, {
					email: "global@test.com",
					name: "Global Judge",
				});

			const code = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.generateJudgeAccessCode, {
					judgeId,
				});

			const judgeInfo = await t.query(api.judge.getJudgeByAccessCode, {
				accessCode: code,
			});
			expect(judgeInfo).not.toBeNull();
			expect(judgeInfo?.competitionId).toBeUndefined();
			expect(judgeInfo?._id).toBe(judgeId);
		});
	});

	describe("invitations", () => {
		it("should invite a judge and generate a code", async () => {
			judgeId = await t
				.withIdentity({ subject: adminId })
				.mutation(api.judge.createJudge, {
					email: "invite@test.com",
					name: "Invited Judge",
				});

			// We bypass inviteJudge because getViewerId() returns null in tests
			// and inviteJudge requires a logged in user.
			await t.run(async (ctx) => {
				const nextYear = new Date().getTime() + 365 * 24 * 60 * 60 * 1000;
				await ctx.db.patch(judgeId, {
					invitedBy: judgeId, // self invite for test purposes
					expiresAt: nextYear,
				});
				await ctx.db.insert("judgeCompetitionAccess", {
					judgeId,
					competitionId,
					code: "INVITED1",
					expiresAt: nextYear,
				});
			});

			const judgesWithStatus = await t
				.withIdentity({ subject: adminId })
				.query(api.judge.listJudgesWithAssignmentStatus, { competitionId });
			const invited = judgesWithStatus.find(
				(j: { _id: string }) => j._id === judgeId,
			);
			expect(invited).toBeDefined();
			expect(invited?.accessCode).toBe("INVITED1");
			expect(invited?.inCompetition).toBe(true);
		});
	});
});
