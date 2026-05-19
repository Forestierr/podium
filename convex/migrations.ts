import { mutation } from "./_generated/server";
import { requireAdmin } from "./auth_helpers";

/**
 * Migration pour copier la valeur de 'sex' vers 'gender' dans la table 'category'.
 * Une fois exécutée, le champ 'sex' pourra être supprimé du schéma.
 */
export const migrateSexToGenderInCategories = mutation({
	args: {},
	handler: async (ctx) => {
		await requireAdmin(ctx);
		const categories = await ctx.db.query("category").collect();
		let count = 0;

		for (const category of categories) {
			// Si gender n'est pas encore défini et que sex l'est
			// @ts-ignore - On ignore car sex n'est plus officiellement dans les types générés si on l'enlève du schéma,
			// mais il est encore présent dans les données de la DB.
			const oldSex = category.sex as string | undefined;

			if (oldSex && !category.gender) {
				await ctx.db.patch(category._id, {
					gender: oldSex,
				});
				count++;
			}
		}

		return {
			processed: categories.length,
			migrated: count,
		};
	},
});

/**
 * Nettoyage : Supprime le champ 'sex' des documents une fois la migration terminée.
 */
export const cleanupSexInCategories = mutation({
	args: {},
	handler: async (ctx) => {
		await requireAdmin(ctx);
		const categories = await ctx.db.query("category").collect();
		let count = 0;

		for (const category of categories) {
			// @ts-ignore
			if (category.sex !== undefined) {
				await ctx.db.patch(category._id, {
					// @ts-ignore - On met à undefined pour supprimer le champ dans Convex
					sex: undefined,
				});
				count++;
			}
		}

		return {
			processed: categories.length,
			cleaned: count,
		};
	},
});
