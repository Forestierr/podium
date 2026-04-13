import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { type QueryCtx, query } from "./_generated/server";

// TODO: Starting order of gymnasts for 1 apparatus (for judges)

// Schedule : turnus with Club
export const schedule = query({
	args: { competitionId: v.id("competition") },
	handler: async (
		ctx: QueryCtx,
		{ competitionId }: { competitionId: Id<"competition"> },
	) => {
		const competition = await ctx.db.get(competitionId);

		const turnusList = await ctx.db
			.query("turnus")
			.withIndex("by_competition", (q) => q.eq("competitionId", competitionId))
			.order("asc")
			.collect();

		const turnusIds = turnusList.map((t) => t._id);

		let groupList: Doc<"group">[] = [];
		for (const turnus of turnusList) {
			const groups = await ctx.db
				.query("group")
				.withIndex("by_turnus", (q) => q.eq("turnusId", turnus._id))
				.collect();
			groupList = groupList.concat(groups);
		}

		const allGymnastIds = groupList.flatMap((group) => group.gymnastsId);
		const gymnastList: Doc<"gymnast">[] = [];
		for (const id of allGymnastIds) {
			const gymnast = await ctx.db.get(id);
			if (gymnast) {
				gymnastList.push(gymnast);
			}
		}

		const allClubIds = [...new Set(gymnastList.map((g) => g.clubId))];
		const ClubList: Doc<"club">[] = [];
		for (const id of allClubIds) {
			const club = await ctx.db.get(id);
			if (club) {
				ClubList.push(club);
			}
		}

		const categoryList = await ctx.db.query("category").collect();
		const categoryMap = new Map(categoryList.map((c) => [c._id, c.name]));

		// 2. Build maps for efficient lookups
		const groupMap = new Map(groupList.map((g) => [g._id, g]));
		const gymnastMap = new Map(
			gymnastList.map((g) => [
				g._id,
				{ ...g, category: categoryMap.get(g.categoryId) ?? "Inconnue" },
			]),
		);
		const ClubMap = new Map(ClubList.map((s) => [s._id, s]));

		// 3. Structure the final schedule data
		const structuredSchedule = turnusList.map((turnus: Doc<"turnus">) => {
			const turnusGroups = groupList.filter(
				(group) => group.turnusId === turnus._id,
			);

			const turnusGymnastIds = turnusGroups.flatMap(
				(group) => group.gymnastsId,
			);

			const turnusGymnasts = turnusGymnastIds
				.map((gymnastId) => gymnastMap.get(gymnastId))
				.filter((g) => g !== undefined);

			const turnusSocieties = [...new Set(turnusGymnasts.map((g) => g.clubId))]
				.map((clubId) => ClubMap.get(clubId))
				.filter((s): s is Doc<"club"> => s !== undefined);

			return {
				...turnus,
				groups: turnusGroups,
				gymnasts: turnusGymnasts,
				societies: turnusSocieties,
				competition: competition,
			};
		});

		return structuredSchedule;
	},
});

// TODO: Starting order : turnus, group, gymnasts, Club
