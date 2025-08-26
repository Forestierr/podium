import { defineSchema, defineTable } from "convex/server";
import { type Validator, v } from "convex/values";
import { getSystemErrorMap } from "util";

// The users, accounts, sessions and verificationTokens tables are modeled
// from https://authjs.dev/getting-started/adapters#models

export const userSchema = {
	email: v.string(),
	name: v.optional(v.string()),
	emailVerified: v.optional(v.number()),
	image: v.optional(v.string()),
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
	users: defineTable(userSchema).index("email", ["email"]),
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
	numbers: defineTable({
		value: v.number(),
	}),

	admin: defineTable({
		lastName: v.string(),
		firstName: v.string(),
		email: v.string(),
		password: v.string(),
	}),

	judge: defineTable({
		lastName: v.string(),
		firstName: v.string(),
	}),

	judgePanel: defineTable({
		token: v.string(),
		judges: v.array(v.id("Judge")),
		apparatus: v.string(),
	}),

	score: defineTable({
		judges: v.id("JudgePanel"),
		score1: v.number(),
		score2: v.number(),
		average: v.number(),
	}),

	competition: defineTable({
		name: v.string(),
		location: v.string(),
		startTime: v.string(),
		endTime: v.string(),
		region: v.string(),
		type: v.string(),
	}),

	club: defineTable({
		name: v.string(),
		email: v.string(),
		password: v.string(),
	}),

	clubCompetition: defineTable({
		clubId: v.id("Club"),
		competitionId: v.id("Competition"),
	}),

	tournus: defineTable({
		date: v.string(),
		startTime: v.string(),
		endTime: v.string(),
		side: v.string(),
		competitionId: v.id("Competition"),
		judgesId: v.array(v.id("Judge")),
	}),

	group: defineTable({
		apparatusStart: v.string(),
		apparatusCurrent: v.string(),
		tournusId: v.id("Tournus"),
		gymnasts: v.array(v.id("Gymnast")),
	}),

	category: defineTable({
		name: v.string(),
		sex: v.string(),
	}),

	gymnast: defineTable({
		lastName: v.string(),
		firstName: v.string(),
		birthYear: v.string(),
		gender: v.string(),
		clubId: v.id("Club"),
		categoryId: v.id("Category"),
	}),

	participant: defineTable({
		gymnast: v.id("Gymnast"),
		clubCompetitionId: v.id("ClubCompetition"),
	}),

	team: defineTable({
		clubCompetitionId: v.id("ClubCompetition"),
		type: v.string(),
	}),

	result: defineTable({
		categoryId: v.id("Category"),
		teamId: v.id("Team"),
		competitionId: v.id("Competition"),
		checked: v.boolean(),
		final: v.boolean(),
	}),
});
