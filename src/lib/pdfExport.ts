import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { OfflineScore } from "./db";

export const exportOfflineScoresToPDF = (
	scores: OfflineScore[],
	competitionName: string,
	judgeName: string,
	apparatus: string,
) => {
	const doc = new jsPDF();

	// Add Title
	doc.setFontSize(18);
	doc.text("Export des Notes (Mode Hors-ligne)", 14, 20);

	// Add Info
	doc.setFontSize(11);
	doc.text(`Compétition : ${competitionName}`, 14, 30);
	doc.text(`Juge : ${judgeName}`, 14, 37);
	doc.text(`Engin : ${apparatus}`, 14, 44);
	doc.text(`Date d'export : ${new Date().toLocaleString()}`, 14, 51);

	// Define table columns
	const tableColumn = [
		"Catégorie",
		"Nom",
		"Prénom",
		"Note 1",
		"Note 2",
		"Total",
	];
	const tableRows: string[][] = [];

	for (const score of scores) {
		// Split name into first and last if possible
		const nameParts = score.gymnastName.split(" ");
		const firstName = nameParts[0] || "";
		const lastName = nameParts.slice(1).join(" ") || "";

		let total = 0;
		if (apparatus === "ST") {
			const isAverageVault =
				score.categoryName.includes("6") || score.categoryName.includes("7");
			if (isAverageVault) {
				const s1 = score.score1 || 0;
				const s2 = score.score2 || 0;
				let sum = 0;
				let count = 0;
				if (s1 > 0) {
					sum += s1;
					count++;
				}
				if (s2 > 0) {
					sum += s2;
					count++;
				}
				total = count > 0 ? sum / count : 0;
			} else {
				total = Math.max(score.score1 || 0, score.score2 || 0);
			}
		} else {
			const s1 = score.score1 || 0;
			const s2 = score.score2 || 0;
			let sum = 0;
			let count = 0;
			if (s1 > 0) {
				sum += s1;
				count++;
			}
			if (s2 > 0) {
				sum += s2;
				count++;
			}
			total = count > 0 ? sum / count : 0;
		}
		const totalStr = total.toFixed(2);

		const scoreData = [
			score.categoryName,
			lastName,
			firstName,
			score.score1.toFixed(1),
			score.score2.toFixed(1),
			totalStr,
		];
		tableRows.push(scoreData);
	}

	// Generate table
	autoTable(doc, {
		head: [tableColumn],
		body: tableRows,
		startY: 60,
		theme: "grid",
		headStyles: { fillColor: [41, 128, 185], textColor: 255 },
		alternateRowStyles: { fillColor: [245, 245, 245] },
	});

	// Save the PDF
	const fileName = `scores_${apparatus}_offline_${new Date().toISOString().slice(0, 10)}.pdf`;
	doc.save(fileName);
};
