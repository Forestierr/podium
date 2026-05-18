import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("group", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let turnusId: Id<"turnus">;
	let groupId: Id<"group">;
	let gymnastId: Id<"gymnast">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Group Test",
				location: "Location",
				startDate: "2024-05-01",
				endDate: "2024-05-02",
				region: "Region",
				type: "Type",
			});
			turnusId = await ctx.db.insert("turnus", {
				competitionId,
				date: "2024-05-01",
				startTime: 1000,
				endTime: 1200,
				side: "A",
				judgePanelsId: [],
			});
			const clubId = await ctx.db.insert("club", {
				name: "Test Club",
				email: "test@club.com",
				password: "password",
			});
			const categoryId = await ctx.db.insert("category", {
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
		});
	});

	it("should create, update and delete a group", async () => {
		groupId = await t
			.withIdentity({ subject: adminId })
			.mutation(api.group.createGroup, {
				apparatusCurrent: "SOL",
				apparatusStart: "SOL",
				gymnastsId: [gymnastId],
				turnusId,
			});

		const group = await t.run(async (ctx) => await ctx.db.get(groupId));
		expect(group).not.toBeNull();
		expect(group?.apparatusCurrent).toBe("SOL");
		expect(group?.gymnastsId).toContain(gymnastId);

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.group.updateGroup, {
				id: groupId,
				apparatusCurrent: "RE",
			});

		const updatedGroup = await t.run(async (ctx) => await ctx.db.get(groupId));
		expect(updatedGroup?.apparatusCurrent).toBe("RE");

		await t
			.withIdentity({ subject: adminId })
			.mutation(api.group.deleteGroup, { id: groupId });
		const deletedGroup = await t.run(async (ctx) => await ctx.db.get(groupId));
		expect(deletedGroup).toBeNull();
	});
});
