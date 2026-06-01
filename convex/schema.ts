import { defineSchema, defineTable } from "convex/server";
import { type Validator, v } from "convex/values";

// The users, accounts, sessions and verificationTokens tables are modeled
// from https://authjs.dev/getting-started/adapters#models

export const userSchema = {
	email: v.string(),
	name: v.optional(v.string()),
	emailVerified: v.optional(v.number()),

	role: v.optional(v.union(v.literal("admin"), v.literal("judge"))),
	invitedBy: v.optional(v.id("users")),
	expiresAt: v.optional(v.number()),
	active: v.optional(v.boolean()),

	accessCode: v.optional(v.string()),
	accessCodeExpiresAt: v.optional(v.number()),
};

export const sessionSchema = {
	userId: v.id("users"),
	expires: v.number(),
	sessionToken: v.string(),
};

export const accountSchema = {
	userId: v.id("users"),
	type: v.union(
		v.literal("email"),
		v.literal("oidc"),
		v.literal("oauth"),
		v.literal("webauthn"),
	),
	provider: v.string(),
	providerAccountId: v.string(),
	refresh_token: v.optional(v.string()),
	access_token: v.optional(v.string()),
	expires_at: v.optional(v.number()),
	token_type: v.optional(v.string() as Validator<Lowercase<string>>),
	scope: v.optional(v.string()),
	id_token: v.optional(v.string()),
	session_state: v.optional(v.string()),
};

export const verificationTokenSchema = {
	identifier: v.string(),
	token: v.string(),
	expires: v.number(),
};

export const authenticatorSchema = {
	credentialID: v.string(),
	userId: v.id("users"),
	providerAccountId: v.string(),
	credentialPublicKey: v.string(),
	counter: v.number(),
	credentialDeviceType: v.string(),
	credentialBackedUp: v.boolean(),
	transports: v.optional(v.string()),
};

const authTables = {
	users: defineTable(userSchema)
		.index("email", ["email"])
		.index("accessCode", ["accessCode"]),
	sessions: defineTable(sessionSchema)
		.index("sessionToken", ["sessionToken"])
		.index("userId", ["userId"]),
	accounts: defineTable(accountSchema)
		.index("providerAndAccountId", ["provider", "providerAccountId"])
		.index("userId", ["userId"]),
	verificationTokens: defineTable(verificationTokenSchema).index(
		"identifierToken",
		["identifier", "token"],
	),
	authenticators: defineTable(authenticatorSchema)
		.index("userId", ["userId"])
		.index("credentialID", ["credentialID"]),
};

export default defineSchema({
	...authTables,

	judgePanel: defineTable({
		// TODO make sure this user is a judge
		judgesId: v.array(v.id("users")),
		apparatus: v.string(),
		competitionId: v.id("competition"),
	}).index("by_competition", ["competitionId"]),

	score: defineTable({
		judgesPanelId: v.id("judgePanel"),
		gymnastId: v.id("gymnast"),
		score1: v.number(),
		score2: v.number(),
		average: v.number(),
		validated: v.optional(v.boolean()),
	})
		.index("by_gymnast", ["gymnastId"])
		.index("by_judgePanel", ["judgesPanelId"]),

	competition: defineTable({
		name: v.string(),
		location: v.string(),
		startDate: v.string(),
		endDate: v.string(),
		region: v.string(),
		type: v.string(),
		bypassTimeCheck: v.optional(v.boolean()),
		closeOnTimeEnd: v.optional(v.boolean()),
		earlyAccessMinutes: v.optional(v.number()),
	}).index("by_date", ["startDate"]),

	club: defineTable({
		name: v.string(),
		email: v.string(),
		password: v.string(),
	}),

	clubCompetition: defineTable({
		clubId: v.id("club"),
		competitionId: v.id("competition"),
	}),

	turnus: defineTable({
		date: v.string(),
		startTime: v.number(),
		endTime: v.number(),
		side: v.string(),
		competitionId: v.id("competition"),
		judgePanelsId: v.array(v.id("judgePanel")),
		rotationIndex: v.optional(v.number()),
		isFinished: v.optional(v.boolean()),
	})
		.index("by_competition", ["competitionId"])
		.index("by_start_time", ["startTime"])
		.index("by_competition_date_time", ["competitionId", "date", "startTime"]),

	group: defineTable({
		apparatusStart: v.string(),
		apparatusCurrent: v.string(),
		turnusId: v.id("turnus"),
		gymnastsId: v.array(v.id("gymnast")),
	}).index("by_turnus", ["turnusId"]),

	category: defineTable({
		name: v.string(),
		gender: v.string(),
	}),

	gymnast: defineTable({
		lastName: v.string(),
		firstName: v.string(),
		birthYear: v.string(),
		gender: v.string(),
		clubId: v.id("club"),
		categoryId: v.id("category"),
	}),

	participant: defineTable({
		gymnastId: v.id("gymnast"),
		clubCompetitionId: v.id("clubCompetition"),
	}),

	team: defineTable({
		clubCompetitionId: v.id("clubCompetition"),
		type: v.string(),
	}),

	result: defineTable({
		categoryId: v.id("category"),
		competitionId: v.id("competition"),
		checked: v.boolean(),
		final: v.boolean(),
	})
		.index("by_competition", ["competitionId"])
		.index("by_competition_and_category", ["competitionId", "categoryId"]),

	teamResult: defineTable({
		teamId: v.id("team"),
		competitionId: v.id("competition"),
		checked: v.boolean(),
		final: v.boolean(),
	}).index("by_competition", ["competitionId"]),

	judgeCompetitionAccess: defineTable({
		judgeId: v.id("users"),
		competitionId: v.id("competition"),
		code: v.string(),
		expiresAt: v.optional(v.number()),
	})
		.index("by_code", ["code"])
		.index("by_judge_competition", ["judgeId", "competitionId"]),

	rateLimits: defineTable({
		key: v.string(), // Identifier (like access code or session id)
		attempts: v.number(),
		lastAttempt: v.number(),
	}).index("by_key", ["key"]),

	auditLogs: defineTable({
		action: v.string(),
		entityId: v.string(),
		entityType: v.string(),
		userId: v.id("users"),
		details: v.string(),
		timestamp: v.number(),
		competitionId: v.optional(v.id("competition")),
	})
		.index("by_timestamp", ["timestamp"])
		.index("by_competition", ["competitionId"]),

	displayControl: defineTable({
		competitionId: v.id("competition"),
		view: v.string(), // "live", "results", "idle"
		categoryId: v.optional(v.id("category")),
		mode: v.string(), // "standard", "podium"
		revealIndex: v.optional(v.number()), // For step-by-step reveal
		theme: v.optional(v.string()),
		scale: v.optional(v.number()),
		showHeader: v.optional(v.boolean()),
		lastUpdated: v.number(),
	}).index("by_competition", ["competitionId"]),
});
