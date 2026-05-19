import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

export const createuserWithRole = mutation({
	args: {
		email: v.string(),
		name: v.string(),
		role: v.string(),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx);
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
		await requireAdmin(ctx);
		const user = await ctx.db
			.query("users")
			.filter((q) => q.eq(q.field("email"), args.email))
			.first();

		if (user) {
			await ctx.db.delete(user._id);
		}
	},
});
