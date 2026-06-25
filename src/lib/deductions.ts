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
		fault: "Élément manquant (par élément)",
		penalty: "-1.20",
		keywords: ["manquant", "oubli", "imposé", "choix"],
	},
	{
		category: "Général",
		fault: "Élément imposé/libre pas entièrement exécuté (C1-4)",
		penalty: "-0.30",
		keywords: ["terminé", "incomplet", "fin", "c1", "c2", "c3", "c4"],
	},
	{
		category: "Général",
		fault: "Valeur de difficulté trop basse ou trop haute (Dès C5)",
		penalty: "-0.30",
		keywords: ["difficulté", "valeur", "c5", "c6", "c7", "cd", "ch"],
	},
	{
		category: "Général",
		fault: "Élément de base qui compte (Dès C5)",
		penalty: "-1.20",
		keywords: ["base", "compte", "c5", "c6", "c7", "cd", "ch"],
	},
	{
		category: "Général",
		fault: "Par exigence manquante (Dès C5)",
		penalty: "-0.30",
		keywords: ["exigence", "manquante", "c5", "c6", "c7", "cd", "ch"],
	},
	{
		category: "Général",
		fault: "Balancé à vide non autorisé (C4 AB / Dès C5)",
		penalty: "-0.20",
		keywords: ["balancé", "vide", "élan", "autorisé"],
	},
	{
		category: "Général",
		fault: "Balancé intermédiaire non autorisé (C4 AB / Dès C5)",
		penalty: "-0.40",
		keywords: ["balancé", "intermédiaire", "élan"],
	},
	{
		category: "Général",
		fault: "Sortie ne correspond pas à la catégorie (C1-4)",
		penalty: "-0.30",
		keywords: ["sortie", "catégorie", "niveau", "c1", "c2", "c3", "c4"],
	},
	{
		category: "Général",
		fault: "Pas de sortie ou sortie hors programme (C1-4)",
		penalty: "-1.20",
		keywords: ["sortie", "manquante", "oubli", "c1", "c2", "c3", "c4"],
	},
	{
		category: "Général",
		fault: "Sortie < difficulté requise (C5-7, D/H)",
		penalty: "-0.30 par valeur",
		keywords: ["sortie", "catégorie", "niveau", "c5", "c6", "c7", "cd", "ch"],
	},
	{
		category: "Général",
		fault: "Pas de sortie ou élément de base (C5-7, D/H)",
		penalty: "-1.20",
		keywords: [
			"sortie",
			"manquante",
			"oubli",
			"base",
			"c5",
			"c6",
			"c7",
			"cd",
			"ch",
		],
	},
	{
		category: "Présentation",
		fault: "Présentation générale",
		penalty: "max -0.30",
		keywords: ["présentation", "artistique"],
	},
	{
		category: "Ordre",
		fault: "Vêtements, cheveux",
		penalty: "-0.20",
		keywords: ["vêtements", "cheveux", "tenue", "bijoux"],
	},
	{
		category: "Ordre",
		fault: "Comportement anti-sportif",
		penalty: "-0.50",
		keywords: ["comportement", "anti-sportif", "attitude", "respect"],
	},
	{
		category: "Ordre",
		fault: "Salutation manquante",
		penalty: "-0.10 (chaque fois)",
		keywords: ["salut", "salutation", "juges"],
	},
	{
		category: "Ordre",
		fault: "Aide verbale ou par signe (Catégories 1-4)",
		penalty: "-0.20 (chaque fois)",
		keywords: [
			"aide",
			"verbale",
			"parole",
			"signe",
			"coach",
			"c1",
			"c2",
			"c3",
			"c4",
		],
	},
	{
		category: "Ordre",
		fault: "Aide verbale ou par signe (Catégories 5-7, D/H)",
		penalty: "-0.40 (chaque fois)",
		keywords: [
			"aide",
			"verbale",
			"parole",
			"signe",
			"coach",
			"c5",
			"c6",
			"c7",
			"cd",
			"ch",
		],
	},
	{
		category: "Ordre",
		fault: "Aide active (Catégories 1-4)",
		penalty: "-0.40 (chaque fois)",
		keywords: ["aide", "active", "toucher", "parade", "c1", "c2", "c3", "c4"],
	},
	{
		category: "Ordre",
		fault: "Aide active (Catégories 5-7, D/H)",
		penalty: "-0.80 (chaque fois)",
		keywords: [
			"aide",
			"active",
			"toucher",
			"parade",
			"c5",
			"c6",
			"c7",
			"cd",
			"ch",
		],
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
