export type Deduction = {
	category: string;
	fault: string;
	penalty: string;
	keywords: string[];
};

export const deductions: Deduction[] = [
	{
		category: "Général",
		fault: "Technique",
		penalty: "-0.5 max",
		keywords: ["technique", "général", "base"],
	},
	{
		category: "Général",
		fault: "Tenue",
		penalty: "-0.3 max",
		keywords: ["tenue", "général", "posture"],
	},
	{
		category: "Général",
		fault: "Chute",
		penalty: "-0.4",
		keywords: ["chute", "tomber"],
	},
	{
		category: "Général",
		fault: "Réception",
		penalty: "-0.4 max (0.1 par marque de pied)",
		keywords: ["réception", "pied", "pas", "arrivée"],
	},
	{
		category: "Général",
		fault: "Arrêt",
		penalty: "-0.2",
		keywords: ["arrêt", "pause", "interruption"],
	},
	{
		category: "Général",
		fault: "Élément tenu moins de 2 sec",
		penalty: "-0.2",
		keywords: ["tenu", "temps", "secondes"],
	},
	{
		category: "Général",
		fault: "Élément manquant",
		penalty: "-1.2",
		keywords: ["manquant", "oubli"],
	},
	{
		category: "Général",
		fault: "Élément non terminé",
		penalty: "-0.3",
		keywords: ["terminé", "incomplet", "fin"],
	},
	{
		category: "Général",
		fault: "Balancé à vide non autorisé",
		penalty: "-0.3",
		keywords: ["balancé", "vide", "élan", "autorisé"],
	},
	{
		category: "Général",
		fault: "Balancé intermédiaire non autorisé",
		penalty: "-0.4",
		keywords: ["balancé", "intermédiaire", "élan"],
	},
	{
		category: "Général",
		fault: "Sortie pas de la catégorie",
		penalty: "-0.3",
		keywords: ["sortie", "catégorie", "niveau"],
	},
	{
		category: "Général",
		fault: "Pas de sortie",
		penalty: "-1.2",
		keywords: ["sortie", "manquante", "oubli"],
	},
	{
		category: "Présentation",
		fault: "Présentation générale",
		penalty: "max -0.3",
		keywords: ["présentation", "artistique"],
	},
	{
		category: "Ordre",
		fault: "Vêtements, cheveux",
		penalty: "-0.2",
		keywords: ["vêtements", "cheveux", "tenue", "bijoux"],
	},
	{
		category: "Ordre",
		fault: "Comportement anti-sportif",
		penalty: "-0.5",
		keywords: ["comportement", "anti-sportif", "attitude", "respect"],
	},
	{
		category: "Ordre",
		fault: "Salutation manquante",
		penalty: "-0.1 (chaque fois)",
		keywords: ["salut", "salutation", "juges"],
	},
	{
		category: "Ordre",
		fault: "Aide verbale",
		penalty: "-0.2",
		keywords: ["aide", "verbale", "parole", "coach"],
	},
	{
		category: "Ordre",
		fault: "Aide active",
		penalty: "-0.4",
		keywords: ["aide", "active", "toucher", "parade"],
	},
	{
		category: "Spécifique Agrès",
		fault: "Barre trop basse (Reck/BP)",
		penalty: "-0.2",
		keywords: ["barre", "basse", "hauteur", "reck", "bp"],
	},
	{
		category: "Sol",
		fault: "Sortie de sol",
		penalty: "-0.2",
		keywords: ["sol", "sortie", "ligne", "tapis"],
	},
	{
		category: "Anneaux (AB)",
		fault: "Début tardif par balancé à vide",
		penalty: "-0.3",
		keywords: ["ab", "anneaux", "début", "tardif", "balancé"],
	},
	{
		category: "Anneaux (AB)",
		fault: "Amplitude",
		penalty: "entre -0.1 et -0.3",
		keywords: ["ab", "anneaux", "amplitude", "hauteur"],
	},
	{
		category: "Saut (ST)",
		fault: "Pas de la bonne catégorie",
		penalty: "-3.0",
		keywords: ["st", "saut", "catégorie", "faute"],
	},
	{
		category: "Saut (ST)",
		fault: "2 Sauts identiques",
		penalty: "-3.0 (sur le 2ème)",
		keywords: ["st", "saut", "identique", "pareil", "deuxième"],
	},
];

export const tolerances = [
	{ range: "10.0 à 9.5", allowedDiff: "0.2" },
	{ range: "9.40 à 8.80", allowedDiff: "0.3" },
	{ range: "< 8.70", allowedDiff: "0.5" },
];

export const angles = [
	{ range: "1° - 15°", deduction: "-0.1 à -0.2" },
	{ range: "16° - 30°", deduction: "-0.3 à -0.4" },
	{ range: "31° - 45°", deduction: "-0.5" },
	{ range: "> 45°", deduction: "-1.2" },
];
