export type Rule = {
	categoryMatch: string[]; // e.g., ["C5"] or ["C1", "C2", "C3", "C4"] or ["C6", "C7"]
	apparatusMatch: string[]; // e.g., ["ST"], ["SOL"], or ["ALL"]
	requirements: string[]; // List of imposed elements or requirements
	pdfLink?: string; // e.g., "/directives_2026.pdf"
	imageUrl?: string; // Optional image reference
};

export const rules: Rule[] = [
	// --- CATÉGORIES 1 à 4 ---
	{
		categoryMatch: ["C1"],
		apparatusMatch: ["BF"],
		requirements: ["2 éléments imposés", "2 éléments à choix"],
	},
	{
		categoryMatch: ["C1", "C2", "C3", "C4"],
		apparatusMatch: ["SOL"],
		requirements: ["2 éléments imposés", "4 éléments à choix"],
	},
	{
		categoryMatch: ["C1", "C2", "C3"],
		apparatusMatch: ["AB"],
		requirements: ["Exercice imposé"],
	},
	{
		categoryMatch: ["C1", "C2", "C3", "C4"],
		apparatusMatch: ["ST"],
		requirements: ["Exercice imposé"],
	},
	{
		categoryMatch: ["C1", "C2"],
		apparatusMatch: ["BP"],
		requirements: ["Exercice imposé"],
	},
	{
		categoryMatch: ["C2", "C3", "C4"],
		apparatusMatch: ["BF"],
		requirements: ["2 éléments imposés", "3 éléments à choix"],
	},
	{
		categoryMatch: ["C4"],
		apparatusMatch: ["AB"],
		requirements: ["2 éléments imposés", "3 éléments à choix"],
	},
	{
		categoryMatch: ["C3", "C4"],
		apparatusMatch: ["BP"],
		requirements: ["2 éléments imposés", "3 éléments à choix"],
	},

	// --- CATÉGORIES 5 à 7, D/H (Règles générales) ---
	{
		categoryMatch: ["C5"],
		apparatusMatch: ["ALL"],
		requirements: [
			"Exercice libre avec au min. 6 éléments différents",
			"Exigence : 2x Diff 5, 4x Diff 4-7",
			"Sortie : min. Diff 5",
		],
	},
	{
		categoryMatch: ["C6"],
		apparatusMatch: ["ALL"],
		requirements: [
			"Exercice libre avec au min. 6 éléments différents",
			"Exigence : 2x Diff 6, 4x Diff 5-7",
			"Sortie : min. Diff 6",
		],
	},
	{
		categoryMatch: ["C7"],
		apparatusMatch: ["ALL"],
		requirements: [
			"Exercice libre avec au min. 6 éléments différents",
			"Exigence : 2x Diff 7, 4x Diff 6-7",
			"Sortie : min. Diff 7",
		],
	},
	{
		categoryMatch: ["CD", "CH"],
		apparatusMatch: ["ALL"],
		requirements: [
			"Exercice libre avec au min. 6 éléments différents",
			"Exigence : 6x Diff 5-7",
			"Sortie : min. Diff 5",
		],
	},

	// --- SPÉCIFICITÉS PAR AGRÈS (Toutes catégories libres) ---
	{
		categoryMatch: ["C5", "C6", "C7", "CD", "CH"],
		apparatusMatch: ["SOL"],
		requirements: [
			"1 élément à ou par l'appui renversé (pos. I)",
			"2 éléments contenant des types de rotations différentes (min. 2 sur 3)",
		],
	},
	{
		categoryMatch: ["C5", "C6", "C7", "CD", "CH"],
		apparatusMatch: ["BP"],
		requirements: ["1 élément tenu 2 sec."],
	},
	{
		categoryMatch: ["C5", "C6", "C7", "CD", "CH"],
		apparatusMatch: ["BF"],
		requirements: ["Barre fixe haute : Min. 1 élément d'élan en suspension"],
	},

	// --- SPÉCIFICITÉS SAUT (ST) ---
	{
		categoryMatch: ["C5", "C6"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson (appui) : 5 à 6 éléments",
			"2 sauts différents doivent être montrés.",
		],
	},
	{
		categoryMatch: ["C7"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson (appui) : 6 éléments",
			"2 sauts différents doivent être montrés.",
		],
	},
	{
		categoryMatch: ["CD", "CH"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson (appui) : 5 à 6 éléments",
			"2 sauts différents doivent être montrés.",
		],
	},
];

export function getRulesFor(categoryName: string, apparatus: string): Rule[] {
	if (!categoryName || !apparatus) return [];

	return rules.filter((rule) => {
		const matchesCategory = rule.categoryMatch.some((match) =>
			categoryName.toUpperCase().includes(match.toUpperCase()),
		);
		const matchesApparatus =
			rule.apparatusMatch.includes("ALL") ||
			rule.apparatusMatch.includes(apparatus.toUpperCase());

		return matchesCategory && matchesApparatus;
	});
}
