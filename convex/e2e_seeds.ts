import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { internalRotateIfComplete } from "./turnus";

export const seedJudgeFlow = mutation({
	args: {
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		// --- Exhaustive Cleanup of existing E2E data ---

		// 1. Cleanup Competition and related entities
		const existingCompetitions = await ctx.db
			.query("competition")
			.filter((q) => q.eq(q.field("name"), "E2E Competition"))
			.collect();

		for (const comp of existingCompetitions) {
			const compId = comp._id;

			// Delete turnus
			const turnuses = await ctx.db
				.query("turnus")
				.withIndex("by_competition", (q) => q.eq("competitionId", compId))
				.collect();
			for (const t of turnuses) {
				// Delete groups for this turnus
				const groups = await ctx.db
					.query("group")
					.withIndex("by_turnus", (q) => q.eq("turnusId", t._id))
					.collect();
				for (const g of groups) await ctx.db.delete(g._id);
				await ctx.db.delete(t._id);
			}

			// Delete judge panels
			const panels = await ctx.db
				.query("judgePanel")
				.withIndex("by_competition", (q) => q.eq("competitionId", compId))
				.collect();
			for (const p of panels) {
				// Delete scores for this panel
				const scores = await ctx.db
					.query("score")
					.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", p._id))
					.collect();
				for (const s of scores) await ctx.db.delete(s._id);
				await ctx.db.delete(p._id);
			}

			// Delete access records
			const accesses = await ctx.db
				.query("judgeCompetitionAccess")
				.filter((q) => q.eq(q.field("competitionId"), compId))
				.collect();
			for (const a of accesses) await ctx.db.delete(a._id);

			await ctx.db.delete(compId);
		}

		// 2. Cleanup Club and its Gymnasts
		const existingClubs = await ctx.db
			.query("club")
			.filter((q) => q.eq(q.field("name"), "E2E Club"))
			.collect();
		for (const club of existingClubs) {
			const gymnasts = await ctx.db
				.query("gymnast")
				.filter((q) => q.eq(q.field("clubId"), club._id))
				.collect();
			for (const g of gymnasts) await ctx.db.delete(g._id);
			await ctx.db.delete(club._id);
		}

		// 3. Cleanup Users (Judge)
		const existingJudge = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), "judge@e2e.com"))
			.collect();
		for (const user of existingJudge) {
			await ctx.db.delete(user._id);
		}

		// 4. Cleanup Category
		const existingCategories = await ctx.db
			.query("category")
			.filter((q) => q.eq(q.field("name"), "E2E Category"))
			.collect();
		for (const cat of existingCategories) {
			await ctx.db.delete(cat._id);
		}

		// 5. Cleanup Access Code
		const existingAccess = await ctx.db
			.query("judgeCompetitionAccess")
			.filter((q) => q.eq(q.field("code"), "E2E-JUDGE"))
			.collect();
		for (const a of existingAccess) await ctx.db.delete(a._id);

		// ---------------------------------------------------------------
		// SEEDING
		// ---------------------------------------------------------------
		const accessCode = "E2E-JUDGE";

		// 1. Create competition
		const competitionId = await ctx.db.insert("competition", {
			name: "E2E Competition",
			location: "Lausanne",
			startDate: "2024-05-12",
			endDate: "2024-05-13",
			region: "VD",
			type: "C",
			bypassTimeCheck: true,
		});

		// 2. Create category
		const categoryId = await ctx.db.insert("category", {
			name: "E2E Category",
			gender: "F",
		});

		// 3. Create club
		const clubId = await ctx.db.insert("club", {
			name: "E2E Club",
			email: "e2e@club.com",
			password: "password",
		});

		// 4. Create gymnasts
		const gymnast1Id = await ctx.db.insert("gymnast", {
			firstName: "Nadia",
			lastName: "Comăneci",
			gender: "F",
			categoryId,
			birthYear: "2010",
			clubId,
		});

		const gymnast2Id = await ctx.db.insert("gymnast", {
			firstName: "Simone",
			lastName: "Biles",
			gender: "F",
			categoryId,
			birthYear: "2010",
			clubId,
		});

		// 5. Create judge
		const judgeId = await ctx.db.insert("users", {
			email: "judge@e2e.com",
			name: "Judge Dread",
			role: "judge",
		});

		// 6. Create judge panel
		const panelId = await ctx.db.insert("judgePanel", {
			apparatus: "SOL",
			judgesId: [judgeId],
			competitionId,
		});

		// 7. Create turnus
		const turnusId = await ctx.db.insert("turnus", {
			competitionId,
			date: "2024-05-12",
			startTime: Date.now() - 100000,
			endTime: Date.now() + 100000,
			side: "A",
			judgePanelsId: [panelId],
		});

		// 8. Create group
		await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [gymnast1Id, gymnast2Id],
			apparatusStart: "SOL",
			apparatusCurrent: "SOL",
		});

		// 9. Generate access code
		await ctx.db.insert("judgeCompetitionAccess", {
			judgeId,
			competitionId,
			code: accessCode,
			expiresAt: Date.now() + 86400000,
		});

		return {
			accessCode,
			competitionName: "E2E Competition",
			gymnast1FirstName: "Nadia",
			gymnast2FirstName: "Simone",
		};
	},
});

export const seedRotationFlow = mutation({
	args: {
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		// --- Cleanup ---
		const existingComp = await ctx.db
			.query("competition")
			.filter((q) => q.eq(q.field("name"), "Rotation E2E"))
			.collect();
		for (const comp of existingComp) {
			const turnuses = await ctx.db
				.query("turnus")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const t of turnuses) {
				const groups = await ctx.db
					.query("group")
					.filter((q) => q.eq(q.field("turnusId"), t._id))
					.collect();
				for (const g of groups) await ctx.db.delete(g._id);
				await ctx.db.delete(t._id);
			}
			const panels = await ctx.db
				.query("judgePanel")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const p of panels) {
				const scores = await ctx.db
					.query("score")
					.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", p._id))
					.collect();
				for (const s of scores) await ctx.db.delete(s._id);
				await ctx.db.delete(p._id);
			}
			const accesses = await ctx.db
				.query("judgeCompetitionAccess")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const a of accesses) await ctx.db.delete(a._id);
			await ctx.db.delete(comp._id);
		}

		// Cleanup potential leftover users/access
		const leftoverUsers = await ctx.db
			.query("users")
			.filter((q) =>
				q.or(
					q.eq(q.field("email"), "j1@gym.ch"),
					q.eq(q.field("email"), "j2@gym.ch"),
				),
			)
			.collect();
		for (const u of leftoverUsers) await ctx.db.delete(u._id);

		const leftoverAccessSOL = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_code", (q) => q.eq("code", "CODE-SOL"))
			.collect();
		for (const a of leftoverAccessSOL) await ctx.db.delete(a._id);

		const leftoverAccessRE = await ctx.db
			.query("judgeCompetitionAccess")
			.withIndex("by_code", (q) => q.eq("code", "CODE-RE"))
			.collect();
		for (const a of leftoverAccessRE) await ctx.db.delete(a._id);

		// --- Seeding ---
		const competitionId = await ctx.db.insert("competition", {
			name: "Rotation E2E",
			location: "Lausanne",
			startDate: "2024-05-12",
			endDate: "2024-05-13",
			region: "VD",
			type: "C",
			bypassTimeCheck: true,
		});

		const categoryId = await ctx.db.insert("category", {
			name: "P1",
			gender: "M",
		});
		const clubId = await ctx.db.insert("club", {
			name: "Club1",
			email: "c1@gym.ch",
			password: "p",
		});

		const g1 = await ctx.db.insert("gymnast", {
			firstName: "G1",
			lastName: "L1",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});
		const g2 = await ctx.db.insert("gymnast", {
			firstName: "G2",
			lastName: "L2",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});
		const g3 = await ctx.db.insert("gymnast", {
			firstName: "G3",
			lastName: "L3",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});
		const g4 = await ctx.db.insert("gymnast", {
			firstName: "G4",
			lastName: "L4",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});

		const judge1Id = await ctx.db.insert("users", {
			email: "j1@gym.ch",
			name: "Judge SOL",
			role: "judge",
		});
		const judge2Id = await ctx.db.insert("users", {
			email: "j2@gym.ch",
			name: "Judge RE",
			role: "judge",
		});

		const pSOL = await ctx.db.insert("judgePanel", {
			apparatus: "SOL",
			judgesId: [judge1Id],
			competitionId,
		});
		const pRE = await ctx.db.insert("judgePanel", {
			apparatus: "RE",
			judgesId: [judge2Id],
			competitionId,
		});

		const turnusId = await ctx.db.insert("turnus", {
			competitionId,
			date: "2024-05-12",
			startTime: Date.now() - 3600000,
			endTime: Date.now() + 3600000,
			side: "A",
			judgePanelsId: [pSOL, pRE],
			rotationIndex: 0,
		});

		// Group A starts at SOL
		await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [g1, g2],
			apparatusStart: "SOL",
			apparatusCurrent: "SOL",
		});

		// Group B starts at RE
		await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [g3, g4],
			apparatusStart: "RE",
			apparatusCurrent: "RE",
		});

		const codeSOL = "CODE-SOL";
		const codeRE = "CODE-RE";
		await ctx.db.insert("judgeCompetitionAccess", {
			judgeId: judge1Id,
			competitionId,
			code: codeSOL,
			expiresAt: Date.now() + 86400000,
		});
		await ctx.db.insert("judgeCompetitionAccess", {
			judgeId: judge2Id,
			competitionId,
			code: codeRE,
			expiresAt: Date.now() + 86400000,
		});

		return { codeSOL, codeRE, pSOL, pRE, g1, g2, g3, g4, turnusId };
	},
});

export const seedSessionEndFlow = mutation({
	args: {
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		// --- Thorough Cleanup ---
		const existingComp = await ctx.db
			.query("competition")
			.filter((q) => q.eq(q.field("name"), "Session End E2E"))
			.collect();
		for (const comp of existingComp) {
			const turnuses = await ctx.db
				.query("turnus")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const t of turnuses) {
				const groups = await ctx.db
					.query("group")
					.filter((q) => q.eq(q.field("turnusId"), t._id))
					.collect();
				for (const g of groups) await ctx.db.delete(g._id);
				await ctx.db.delete(t._id);
			}
			const panels = await ctx.db
				.query("judgePanel")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const p of panels) {
				const scores = await ctx.db
					.query("score")
					.withIndex("by_judgePanel", (q) => q.eq("judgesPanelId", p._id))
					.collect();
				for (const s of scores) await ctx.db.delete(s._id);
				await ctx.db.delete(p._id);
			}
			const accesses = await ctx.db
				.query("judgeCompetitionAccess")
				.filter((q) => q.eq(q.field("competitionId"), comp._id))
				.collect();
			for (const a of accesses) await ctx.db.delete(a._id);
			await ctx.db.delete(comp._id);
		}

		const existingJudge = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), "j_end@gym.ch"))
			.collect();
		for (const j of existingJudge) await ctx.db.delete(j._id);

		const existingAccess = await ctx.db
			.query("judgeCompetitionAccess")
			.filter((q) => q.eq(q.field("code"), "END-CODE"))
			.collect();
		for (const a of existingAccess) await ctx.db.delete(a._id);

		// --- Seeding ---
		const competitionId = await ctx.db.insert("competition", {
			name: "Session End E2E",
			location: "Lausanne",
			startDate: "2024-05-12",
			endDate: "2024-05-13",
			region: "VD",
			type: "C",
			bypassTimeCheck: false,
			earlyAccessMinutes: 60,
		});

		const categoryId = await ctx.db.insert("category", {
			name: "P1",
			gender: "F",
		});
		const clubId = await ctx.db.insert("club", {
			name: "Club1",
			email: "c1@gym.ch",
			password: "p",
		});
		const g1 = await ctx.db.insert("gymnast", {
			firstName: "Nadia",
			lastName: "C",
			gender: "F",
			categoryId,
			birthYear: "2010",
			clubId,
		});
		const g2 = await ctx.db.insert("gymnast", {
			firstName: "Simone",
			lastName: "B",
			gender: "F",
			categoryId,
			birthYear: "2010",
			clubId,
		});

		const judgeId = await ctx.db.insert("users", {
			email: "j_end@gym.ch",
			name: "Judge End",
			role: "judge",
		});
		const panelId = await ctx.db.insert("judgePanel", {
			apparatus: "SOL",
			judgesId: [judgeId],
			competitionId,
		});

		const turnusId = await ctx.db.insert("turnus", {
			competitionId,
			date: "2024-05-12",
			startTime: Date.now() - 3600000,
			endTime: Date.now() + 3600000,
			side: "A",
			judgePanelsId: [panelId],
		});

		await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [g1, g2],
			apparatusStart: "SOL",
			apparatusCurrent: "SOL",
		});

		const code = "END-CODE";
		await ctx.db.insert("judgeCompetitionAccess", {
			judgeId,
			competitionId,
			code,
			expiresAt: Date.now() + 86400000,
		});

		return { code, gymnast1FirstName: "Nadia", gymnast2FirstName: "Simone" };
	},
});

export const seedSpectatorFlow = mutation({
	args: {
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		// Cleanup
		const existing = await ctx.db
			.query("competition")
			.filter((q) => q.eq(q.field("name"), "Spectator E2E"))
			.collect();
		for (const c of existing) await ctx.db.delete(c._id);

		const competitionId = await ctx.db.insert("competition", {
			name: "Spectator E2E",
			location: "Lausanne",
			startDate: "2024-05-12",
			endDate: "2024-05-13",
			region: "VD",
			type: "C",
			bypassTimeCheck: true,
		});

		const categoryId = await ctx.db.insert("category", {
			name: "P1",
			gender: "M",
		});
		const clubId = await ctx.db.insert("club", {
			name: "Spectator Club",
			email: "spec@club.ch",
			password: "p",
		});

		const g1 = await ctx.db.insert("gymnast", {
			firstName: "Alice",
			lastName: "A",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});
		const g2 = await ctx.db.insert("gymnast", {
			firstName: "Bob",
			lastName: "B",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});
		const g3 = await ctx.db.insert("gymnast", {
			firstName: "Charlie",
			lastName: "C",
			gender: "M",
			categoryId,
			birthYear: "2015",
			clubId,
		});

		const judgeId = await ctx.db.insert("users", {
			email: "j_spec@gym.ch",
			name: "Judge Spec",
			role: "judge",
		});
		const panelId = await ctx.db.insert("judgePanel", {
			apparatus: "SOL",
			judgesId: [judgeId],
			competitionId,
		});

		const turnusId = await ctx.db.insert("turnus", {
			competitionId,
			date: "2024-05-12",
			startTime: Date.now() - 3600000,
			endTime: Date.now() + 3600000,
			side: "A",
			judgePanelsId: [panelId],
			rotationIndex: 0,
		});

		await ctx.db.insert("group", {
			turnusId,
			gymnastsId: [g1, g2, g3],
			apparatusStart: "SOL",
			apparatusCurrent: "SOL",
		});

		// Add one score for Alice (becomes "Previous")
		await ctx.db.insert("score", {
			gymnastId: g1,
			judgesPanelId: panelId,
			score1: 9.5,
			score2: 9.6,
			average: 9.55,
			validated: true,
		});

		// Create a final result for the rankings page
		await ctx.db.insert("result", {
			competitionId,
			categoryId,
			checked: true,
			final: true,
		});

		return { competitionId, categoryId, g1, g2, g3 };
	},
});

export const completePanelScores = mutation({
	args: {
		panelId: v.id("judgePanel"),
		gymnastIds: v.array(v.id("gymnast")),
		secret: v.optional(v.string()),
	},
	handler: async (ctx, { panelId, gymnastIds, secret }) => {
		const isE2E = secret && secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		for (const gymnastId of gymnastIds) {
			await ctx.db.insert("score", {
				gymnastId,
				judgesPanelId: panelId,
				score1: 9.0,
				score2: 9.1,
				average: 9.05,
				validated: true,
			});
		}

		// Trigger rotation check manually
		const panel = await ctx.db.get(panelId);
		if (!panel) return;
		const allTurnus = await ctx.db.query("turnus").collect();
		const turnus = allTurnus.find((t) => t.judgePanelsId.includes(panelId));
		if (turnus) {
			await internalRotateIfComplete(ctx, turnus._id);
		}
	},
});

export const seedFullWorkflowBase = mutation({
	args: {
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		// If we ever add requireAdmin here, isE2E will allow bypassing it
		// Cleanup
		const existingComp = await ctx.db
			.query("competition")
			.filter((q) => q.eq(q.field("name"), "Full Workflow Comp"))
			.collect();
		for (const c of existingComp) {
			await ctx.db.delete(c._id);
		}

		// Cleanup base entities
		const adminEmail = "admin-full@e2e.com";
		const judgeEmail = "judge-full@e2e.com";

		const existingAdmin = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), adminEmail))
			.first();
		if (existingAdmin) await ctx.db.delete(existingAdmin._id);

		const existingJudge = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), judgeEmail))
			.first();
		if (existingJudge) await ctx.db.delete(existingJudge._id);

		const existingClub = await ctx.db
			.query("club")
			.filter((q) => q.eq(q.field("name"), "Full Workflow Club"))
			.first();
		if (existingClub) await ctx.db.delete(existingClub._id);

		const existingCat = await ctx.db
			.query("category")
			.filter((q) => q.eq(q.field("name"), "Full Workflow Category"))
			.first();
		if (existingCat) await ctx.db.delete(existingCat._id);

		// Create Admin
		const adminId = await ctx.db.insert("users", {
			email: adminEmail,
			name: "Admin Full",
			role: "admin",
		});

		// Create Judge
		const judgeId = await ctx.db.insert("users", {
			email: judgeEmail,
			name: "Judge Full",
			role: "judge",
		});

		// Create Club
		await ctx.db.insert("club", {
			name: "Full Workflow Club",
			email: "club@full.com",
			password: "password",
		});

		// Create Category
		await ctx.db.insert("category", {
			name: "Full Workflow Category",
			gender: "M",
		});

		return {
			admin: { _id: adminId, email: adminEmail, name: "Admin Full" },
			judgeName: "Judge Full",
		};
	},
});
