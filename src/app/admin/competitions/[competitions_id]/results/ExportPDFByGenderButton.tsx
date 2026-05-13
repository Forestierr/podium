"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";

interface ExportPDFByGenderButtonProps {
	competitionId: Id<"competition">;
}

export function ExportPDFByGenderButton({
	competitionId,
}: ExportPDFByGenderButtonProps) {
	const [isGenerating, setIsLoading] = useState(false);
	const exportData = useQuery(api.results.allResultsByGenderForExport, {
		competitionId,
	});

	// Helper to convert SVG to DataURL for jsPDF while maintaining aspect ratio and high quality
	const svgToPng = async (
		url: string,
		targetWidthMm: number,
		targetHeightMm: number,
	): Promise<{ data: string; width: number; height: number } | null> => {
		return new Promise((resolve) => {
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.onload = () => {
				const naturalRatio = img.width / img.height;
				let width = targetWidthMm;
				let height = targetWidthMm / naturalRatio;

				if (height > targetHeightMm) {
					height = targetHeightMm;
					width = targetHeightMm * naturalRatio;
				}

				const canvas = document.createElement("canvas");
				// Increase scale for high-definition rendering (8x)
				const pixelScale = 8;
				canvas.width = width * pixelScale;
				canvas.height = height * pixelScale;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(null);
					return;
				}
				// Smooth rendering
				ctx.imageSmoothingEnabled = true;
				ctx.imageSmoothingQuality = "high";
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				resolve({ data: canvas.toDataURL("image/png", 1.0), width, height });
			};
			img.onerror = () => resolve(null);
			img.src = url;
		});
	};

	const generatePDF = async () => {
		if (!exportData) return;

		setIsLoading(true);
		try {
			const { competition, data, isProvisional, isUnpublished } = exportData;
			const doc = new jsPDF();
			const pageWidth = doc.internal.pageSize.getWidth();
			const pageHeight = doc.internal.pageSize.getHeight();

			// Pre-load logos with specific target bounds
			const titleLogo = await svgToPng("/icon-text.svg", 100, 30);
			const headerLogo = await svgToPng("/icon.svg", 10, 10);
			const watermarkLogo = await svgToPng("/icon-text.svg", 70, 30);

			// Helper for watermark
			const addWatermark = (pdf: jsPDF) => {
				pdf.saveGraphicsState();
				// @ts-ignore - GState is available in jsPDF but sometimes missing from types
				pdf.setGState(new pdf.GState({ opacity: 0.08 }));
				pdf.setFontSize(40);
				pdf.setTextColor(100, 116, 139); // muted-foreground-ish

				const watermarkText = isProvisional ? "PROVISOIRE" : "NON PUBLIÉ";

				// Create a repeating pattern
				let i = 0;
				for (let y = 20; y < pageHeight + 50; y += 80) {
					for (let x = 0; x < pageWidth + 50; x += 100) {
						if (i % 2 === 0) {
							pdf.text(watermarkText, x, y, {
								align: "center",
								angle: 45,
							});
						} else if (watermarkLogo) {
							// Draw logo rotated
							pdf.addImage(
								watermarkLogo.data,
								"PNG",
								x - watermarkLogo.width / 2,
								y - watermarkLogo.height / 2,
								watermarkLogo.width,
								watermarkLogo.height,
								undefined,
								undefined,
								45,
							);
						}
						i++;
					}
				}
				pdf.restoreGraphicsState();
			};

			// Pre-load apparatus icons (small but high quality)
			const apparatusIcons: Record<
				string,
				{ data: string; width: number; height: number } | null
			> = {
				RE: await svgToPng("/icons/icon_re.svg", 7, 7),
				SOL: await svgToPng("/icons/icon_sol.svg", 7, 7),
				AB: await svgToPng("/icons/icon_ab.svg", 7, 7),
				ST: await svgToPng("/icons/icon_st.svg", 7, 7),
				BP: await svgToPng("/icons/icon_bp.svg", 7, 7),
			};

			// --- TITLE PAGE ---
			if (titleLogo) {
				const xPos = pageWidth / 2 - titleLogo.width / 2;
				doc.addImage(
					titleLogo.data,
					"PNG",
					xPos,
					40,
					titleLogo.width,
					titleLogo.height,
				);
			}

			doc.setFontSize(28);
			doc.setTextColor(37, 99, 235); // primary color
			doc.text("CAHIER DES RÉSULTATS", pageWidth / 2, 85, { align: "center" });
			doc.setFontSize(18);
			doc.text("(PAR SEXE)", pageWidth / 2, 95, { align: "center" });

			doc.setDrawColor(37, 99, 235);
			doc.setLineWidth(0.5);
			doc.line(pageWidth / 2 - 30, 100, pageWidth / 2 + 30, 100);

			// Subtitle for Provisoire / Non publié
			if (isProvisional || isUnpublished) {
				doc.setFontSize(14);
				doc.setTextColor(220, 38, 38); // red-600
				const statusText = isProvisional
					? "Résultats Provisoires et Non publiés"
					: "Résultats Non publiés";
				doc.text(statusText, pageWidth / 2, 107, { align: "center" });
			}

			doc.setFontSize(22);
			doc.setTextColor(30, 41, 59); // text-foreground
			doc.text(competition.name, pageWidth / 2, 120, { align: "center" });

			doc.setFontSize(14);
			doc.setTextColor(100, 116, 139); // muted-foreground
			const dateStr = new Date(competition.startDate).toLocaleDateString(
				"fr-FR",
				{
					day: "numeric",
					month: "long",
					year: "numeric",
				},
			);
			doc.text(`${competition.location} - ${dateStr}`, pageWidth / 2, 130, {
				align: "center",
			});

			// Footer on title page
			doc.setFontSize(10);
			doc.setTextColor(148, 163, 184);
			doc.text("Généré par Podium", pageWidth / 2, pageHeight - 20, {
				align: "center",
			});
			doc.setTextColor(37, 99, 235);
			doc.text("podium.rob1forest.com", pageWidth / 2, pageHeight - 15, {
				align: "center",
			});

			if (isProvisional || isUnpublished) addWatermark(doc);

			// --- GENDER PAGES ---
			for (const categoryData of data) {
				doc.addPage();
				const isGirl = categoryData.category.gender === "F";

				// Header on every results page
				doc.setFontSize(10);
				doc.setTextColor(148, 163, 184);
				doc.text(`Podium - ${competition.name}`, 14, 12);

				if (headerLogo) {
					// Perfectly scaled and positioned icon
					doc.addImage(
						headerLogo.data,
						"PNG",
						pageWidth - 14 - headerLogo.width,
						6,
						headerLogo.width,
						headerLogo.height,
					);
				}

				// Category Title
				doc.setFontSize(18);
				doc.setTextColor(37, 99, 235);
				doc.text(categoryData.category.name, 14, 25);

				// Prepare Table Data
				const baseHead = [
					"Dist.",
					"Rang",
					"Nom Prénom",
					"Société",
					"Année",
					"RE",
					"SOL",
					"AB",
					"ST",
					"BP",
					"Total",
				];

				// Hide BP for girls
				const columnsToKeep = isGirl
					? [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]
					: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
				const head = [columnsToKeep.map((i) => baseHead[i] ?? "")];

				const body = categoryData.athletes.map((athlete) => {
					const totalAthletes = categoryData.athletes.length;
					let dist = "";

					if (athlete.rank === 1) dist = "Or";
					else if (athlete.rank === 2) dist = "Ag.";
					else if (athlete.rank === 3) dist = "Br.";
					else if (
						athlete.rank <= Math.max(4, Math.floor(totalAthletes * 0.4))
					) {
						dist = "Dist.";
					}

					const getScore = (app: string) => {
						const s = athlete.scores.find((s) => s.apparatus === app);
						return s ? s.average.toFixed(2) : "-";
					};

					const fullRow = [
						dist,
						athlete.rank,
						`${athlete.lastName} ${athlete.firstName}`,
						athlete.club || "-",
						athlete.birthYear,
						getScore("RE"),
						getScore("SOL"),
						getScore("AB"),
						getScore("ST"),
						getScore("BP"),
						athlete.total.toFixed(2),
					];

					return columnsToKeep.map((i) => fullRow[i] ?? "");
				});

				autoTable(doc, {
					head: head,
					body: body,
					startY: 30,
					theme: "striped",
					headStyles: {
						fillColor: [37, 99, 235],
						textColor: [255, 255, 255],
						fontSize: 10,
						halign: "center",
						minCellHeight: 12, // More height for icons
					},
					didDrawCell: (data) => {
						// Custom drawing for apparatus icons in headers
						if (data.section === "head") {
							// Find which apparatus this column corresponds to
							const headerText = data.cell.text[0];
							const apparatusNames = ["RE", "SOL", "AB", "ST", "BP"];

							if (headerText && apparatusNames.includes(headerText)) {
								const icon = apparatusIcons[headerText];

								if (icon) {
									// Clear the text
									doc.setFillColor(37, 99, 235);
									doc.rect(
										data.cell.x + 2,
										data.cell.y + 2,
										data.cell.width - 4,
										data.cell.height - 4,
										"F",
									);

									// Draw the icon centered
									const x = data.cell.x + data.cell.width / 2 - icon.width / 2;
									const y =
										data.cell.y + data.cell.height / 2 - icon.height / 2;
									doc.addImage(icon.data, "PNG", x, y, icon.width, icon.height);
								}
							}
						}
					},
					columnStyles: {
						0: { fontStyle: "bold", halign: "center", cellWidth: 15 },
						1: { halign: "center", cellWidth: 12 },
						2: { cellWidth: "auto" },
						3: { cellWidth: "auto" },
						4: { halign: "center", cellWidth: 15 },
						// Adaptive styles for the remaining columns
					},
					styles: {
						fontSize: 9,
						cellPadding: 2,
					},
					// Apply right alignment for all numeric columns (the last 5 or 6 depending on isGirl)
					didParseCell: (data) => {
						if (data.section === "body" && data.column.index >= 5) {
							data.cell.styles.halign = "right";
							if (data.column.index === columnsToKeep.length - 1) {
								data.cell.styles.fontStyle = "bold";
							}
						}
					},
				});

				if (isProvisional || isUnpublished) addWatermark(doc);
			}

			// --- PAGINATION ---
			const pageCount = doc.internal.pages.length - 1;
			for (let i = 1; i <= pageCount; i++) {
				doc.setPage(i);
				doc.setFontSize(10);
				doc.setTextColor(148, 163, 184);
				doc.text(`Page ${i} sur ${pageCount}`, pageWidth / 2, pageHeight - 10, {
					align: "center",
				});
			}

			// Save the PDF
			let fileNamePrefix = "";
			if (isProvisional) fileNamePrefix = "PROVISOIRE_";
			else if (isUnpublished) fileNamePrefix = "NON_PUBLIE_";

			doc.save(
				`${fileNamePrefix}resultats_par_sexe_${competition.name.replace(/\s+/g, "_")}.pdf`,
			);
			toast.success("PDF téléchargé avec succès.");
		} catch (error) {
			console.error("PDF generation error:", error);
			toast.error("Erreur lors de la génération du PDF.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Button
			onClick={generatePDF}
			disabled={isGenerating || !exportData}
			variant="outline"
			size="sm"
			className="border-primary text-primary hover:bg-primary/5"
		>
			{isGenerating ? (
				<>
					<Loader2 className="mr-2 h-4 w-4 animate-spin" />
					Génération...
				</>
			) : (
				<>
					<FileDown className="mr-2 h-4 w-4" />
					Exporter PDF par Sexe
				</>
			)}
		</Button>
	);
}
