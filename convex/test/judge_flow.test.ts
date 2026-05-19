import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";

test("judge flow: turnus completion and gymnast persistence", async () => {
	const t = convexTest(schema);

	// Create admin and judge users
	const adminId = await t.run(async (ctx) => {
		return await ctx.db.insert("users", {
			email: "admin@test.com",
			role: "admin",
			name: "Admin",
		});
	});

	const judgeId = await t.run(async (ctx) => {
		return await ctx.db.insert("users", {
			email: "judge@test.com",
			role: "judge",
			name: "Judge 1",
		});
	});

	const adminIdentity = { name: "Admin", subject: adminId, role: "admin" };
	const judgeIdentity = { name: "Judge 1", subject: judgeId, role: "judge" };

	// 1. Setup competition
	const competitionId = await t
		.withIdentity(adminIdentity as { subject: string })
		.mutation(api.competitions.createCompetition, {
			name: "Test Comp",
			location: "Test Location",
			startDate: "2024-01-01",
			endDate: "2024-01-02",
			region: "VD",
			type: "C",
		});

	// 2. Setup category
	const categoryId = await t
		.withIdentity(adminIdentity as { subject: string })
		.mutation(api.category.createCategory, {
			name: "Test Category",
			gender: "M",
		});

	// 3. Setup judge panel
	const panelId = await t
		.withIdentity(adminIdentity as { subject: string })
		.mutation(api.judge.createJudgePanel, {
			competitionId,
			apparatus: "SOL",
			judgesId: [judgeId],
		});

	// 4. Setup turnus
	const turnusId = await t
		.withIdentity(adminIdentity as { subject: string })
		.mutation(api.turnus.createTurnus, {
			competitionId,
			date: "2024-01-01",
			startTime: Date.now() - 10000,
			endTime: Date.now() + 10000,
			side: "A",
			judgePanelsId: [panelId],
		});

	// 5. Setup club and gymnast
	const clubId = await t.run(async (ctx) => {
		return await ctx.db.insert("club", {
			name: "Test Club",
			email: "test@club.com",
			password: "pass",
		});
	});

	const gymnastId = await t
		.withIdentity(adminIdentity as { subject: string })
		.mutation(api.gymnast.createGymnast, {
			firstName: "John",
			lastName: "Doe",
			gender: "M",
			categoryId,
			birthYear: "2010",
			clubId,
		});

	// 6. Setup group
	await t.run(async (ctx) => {
		return await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [gymnastId],
			apparatusStart: "SOL",
			apparatusCurrent: "SOL",
		});
	});

	// 7. Verify gymnasts are present before scoring
	let gymnasts = await t.query(api.turnus.getGymnastsForTurnus, {
		turnusId,
		apparatus: "SOL",
	});
	expect(gymnasts.length).toBe(1);

	// 8. Score the gymnast
	await t
		.withIdentity(judgeIdentity as { subject: string })
		.mutation(api.scores.upsertGymnastScore, {
			gymnastId,
			judgesPanelId: panelId,
			score1: 9.0,
			score2: 9.0,
		});

	// 9. Check if turnus is marked as finished
	const turnusList = await t.query(api.turnus.listTurnus, { competitionId });
	expect(turnusList[0]?.isFinished).toBe(true);

	// 10. Verify gymnasts are STILL present after turnus is finished
	// (Crucial for the "Finished" page to work correctly in the frontend)
	gymnasts = await t.query(api.turnus.getGymnastsForTurnus, {
		turnusId,
		apparatus: "SOL",
	});

	expect(gymnasts.length).toBe(1);
	expect(gymnasts[0]?.firstName).toBe("John");
});
