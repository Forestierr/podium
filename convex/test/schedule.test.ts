import { convexTest } from "convex-test";
import { beforeEach, describe, expect, it } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import { setupTestUser } from "./test_utils";

describe("schedule", () => {
	let t: ReturnType<typeof convexTest>;
	let competitionId: Id<"competition">;
	let turnusId: Id<"turnus">;
	let gymnastId: Id<"gymnast">;
	let adminId: Id<"users">;

	beforeEach(async () => {
		t = convexTest(schema);
		adminId = await setupTestUser(t, "admin");

		await t.run(async (ctx) => {
			competitionId = await ctx.db.insert("competition", {
				name: "Schedule Test",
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
			await ctx.db.insert("group", {
				turnusId,
				apparatusStart: "SOL",
				apparatusCurrent: "SOL",
				gymnastsId: [gymnastId],
			});
		});
	});

	it("should return the correctly structured schedule", async () => {
		const scheduleData = await t.query(api.schedule.schedule, {
			competitionId,
		});

		expect(scheduleData).toHaveLength(1);
		expect(scheduleData[0]?.groups).toHaveLength(1);
		expect(scheduleData[0]?.gymnasts).toHaveLength(1);
		expect(scheduleData[0]?.societies).toHaveLength(1);
		expect(scheduleData[0]?.gymnasts[0]?.firstName).toBe("John");
		expect(scheduleData[0]?.societies[0]?.name).toBe("Test Club");
	});
});
