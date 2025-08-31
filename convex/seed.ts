import { v } from "convex/values";
import { mutation } from "./_generated/server";

export const createuserWithRole = mutation({
	args: {
		email: v.string(),
		name: v.string(),
		role: v.string(),
	},
	handler: async (ctx, args) => {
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
	},
	handler: async (ctx, args) => {
		const users = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), args.email))
			.collect();

		if (users !== undefined && users.length >= 1) {
			await ctx.db.delete(users[0]?._id);
		}
	},
});
