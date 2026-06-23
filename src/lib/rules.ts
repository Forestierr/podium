export type Rule = {
	categoryMatch: string[]; // e.g., ["C5"] or ["C1", "C2", "C3", "C4"] or ["C6", "C7"]
	apparatusMatch: string[]; // e.g., ["ST"], ["SOL"], or ["ALL"]
	requirements: string[]; // List of imposed elements or requirements
	pdfLink?: string; // e.g., "/directives_2026.pdf"
	imageUrl?: string; // Optional image reference
};

export const rules: Rule[] = [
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
	{
		categoryMatch: ["C5", "C6"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson pour les sauts passant par l'appui : 5 à 6 éléments",
			"2 sauts différents doivent être montrés.",
		],
	},
	{
		categoryMatch: ["C7"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson pour les sauts passant par l'appui : 6 éléments",
			"2 sauts différents doivent être montrés.",
		],
	},
	{
		categoryMatch: ["CD", "CH"],
		apparatusMatch: ["ST"],
		requirements: [
			"Hauteur du caisson pour les sauts passant par l'appui : 5 à 6 éléments",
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
