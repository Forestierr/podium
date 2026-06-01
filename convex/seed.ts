import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const createuserWithRole = mutation({
	args: {
		email: v.string(),
		name: v.string(),
		role: v.string(),
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		// Bypass if secret matches (for E2E)
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;

		// Allow E2E tests to get or create the admin user
		const existingUser = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), args.email))
			.first();

		if (existingUser) {
			return {
				_id: existingUser._id,
				email: existingUser.email,
				name: existingUser.name,
			};
		}

		if (!isE2E) {
			const anyAdmin = await ctx.db
				.query("users")
				.filter((q) => q.eq(q.field("role"), "admin"))
				.first();

			if (anyAdmin) {
				await requireAdmin(ctx);
			}
		}

		const judgeId = await ctx.db.insert("users", {
			email: args.email,
			name: args.name,
			role: "admin",
		});
		return { _id: judgeId, email: args.email, name: args.name };
	},
});

export const deleteUser = mutation({
	args: {
		email: v.string(),
		secret: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const isE2E =
			args.secret && args.secret === process.env.CONVEX_AUTH_ADAPTER_SECRET;
		if (!isE2E) {
			await requireAdmin(ctx);
		}
		const user = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), args.email))
			.first();

		if (user) {
			await ctx.db.delete(user._id);
		}
	},
});
