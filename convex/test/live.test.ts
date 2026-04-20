import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("live", () => {
	let t: ReturnType<typeof convexTest>;
	let adminId: Id<"users">;
	let competitionId: Id<"competition">;
	let clubId: Id<"club">;
	let categoryId: Id<"category">;
	let gymnast1Id: Id<"gymnast">;
	let gymnast2Id: Id<"gymnast">;
	let judgePanelId: Id<"judgePanel">;
	let turnusId: Id<"turnus">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Live Test Comp",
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
				sex: "M",
			});
			gymnast1Id = await ctx.db.insert("gymnast", {
				firstName: "Alice",
				lastName: "One",
				birthYear: "2010",
				gender: "F",
				clubId,
				categoryId,
			});
			gymnast2Id = await ctx.db.insert("gymnast", {
				firstName: "Bob",
				lastName: "Two",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			judgePanelId = await ctx.db.insert("judgePanel", {
				judgesId: [adminId],
				apparatus: "SOL",
				competitionId,
			});
			turnusId = await ctx.db.insert("turnus", {
				date: "2024-05-01",
				startTime: Date.now(),
				endTime: Date.now() + 3600000,
				side: "A",
				competitionId,
				judgePanelsId: [judgePanelId],
				isFinished: false,
			});
			await ctx.db.insert("group", {
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				turnusId,
				gymnastsId: [gymnast1Id, gymnast2Id],
			});
		});
	});

	it("should show correct current and previous gymnasts", async () => {
		// 1. Initial state: Alice is current, Previous is null/undefined
		let live = await t.query(api.live.getLiveTV, { competitionId });
		expect(live?.turnuses).toHaveLength(1);
		let sol = live?.turnuses?.[0]?.apparatuses[0]!;
		expect(sol?.apparatus).toBe("SOL");
		expect(sol?.currentGymnast?.lastName).toBe("One");
		expect(sol?.previousGymnast).toBeFalsy();
		expect(sol?.previousScore).toBeFalsy();

		// 2. Score Alice (G1)
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast1Id,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.0,
			});

		// 3. After Alice scored: Bob is current, Alice is previous with score 9.0
		live = await t.query(api.live.getLiveTV, { competitionId });
		sol = live?.turnuses?.[0]?.apparatuses[0]!;
		expect(sol?.currentGymnast?.lastName).toBe("Two");
		expect(sol?.previousGymnast?.lastName).toBe("One");
		expect(sol?.previousScore).toBe(9.0);

		// 4. Score Bob (G2)
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast2Id,
				judgesPanelId: judgePanelId,
				score1: 8.5,
				score2: 8.5,
			});

		// 5. After Bob scored: Current is null/undefined, Bob is previous with score 8.5
		live = await t.query(api.live.getLiveTV, { competitionId });
		sol = live?.turnuses?.[0]?.apparatuses[0]!;
		expect(sol?.currentGymnast).toBeFalsy();
		expect(sol?.previousGymnast?.lastName).toBe("Two");
		expect(sol?.previousScore).toBe(8.5);
	});

	it("should handle multiple groups on the same apparatus", async () => {
		let gymnast3Id: Id<"gymnast">;
		await t.run(async (ctx) => {
			gymnast3Id = await ctx.db.insert("gymnast", {
				firstName: "Charlie",
				lastName: "Three",
				birthYear: "2010",
				gender: "M",
				clubId,
				categoryId,
			});
			await ctx.db.insert("group", {
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				turnusId,
				gymnastsId: [gymnast3Id],
			});
		});

		// Total gymnasts at SOL: Alice, Bob, then Charlie
		let live = await t.query(api.live.getLiveTV, { competitionId });
		let sol = live?.turnuses?.[0]?.apparatuses[0]!;
		expect(sol?.currentGymnast?.lastName).toBe("One");

		// Score Alice and Bob
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast1Id,
				judgesPanelId: judgePanelId,
				score1: 9.0,
				score2: 9.0,
			});
		await t
			.withIdentity({ subject: adminId })
			.mutation(api.scores.upsertGymnastScore, {
				gymnastId: gymnast2Id,
				judgesPanelId: judgePanelId,
				score1: 8.5,
				score2: 8.5,
			});

		// Charlie should be current, Bob previous
		live = await t.query(api.live.getLiveTV, { competitionId });
		sol = live?.turnuses?.[0]?.apparatuses[0]!;
		expect(sol?.currentGymnast?.lastName).toBe("Three");
		expect(sol?.previousGymnast?.lastName).toBe("Two");
		expect(sol?.previousScore).toBe(8.5);
	});
});
