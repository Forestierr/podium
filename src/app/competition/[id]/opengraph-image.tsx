import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = {
	width: 1200,
	height: 630,
};

export const contentType = "image/png";

export default async function Image({ params }: { params: { id: string } }) {
	const competition = await fetchQuery(api.competitions.getCompetition, {
		competitionId: params.id as Id<"competition">,
	});

	return new ImageResponse(
		<div
			style={{
				background: "linear-gradient(to bottom right, #2563eb, #7c3aed)",
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				fontFamily: "sans-serif",
				padding: "60px",
			}}
		>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					background: "white",
					borderRadius: "32px",
					padding: "50px 80px",
					boxShadow: "0 30px 60px rgba(0,0,0,0.4)",
					width: "100%",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						marginBottom: "30px",
					}}
				>
					<svg
						width="80"
						height="80"
						viewBox="0 0 24 24"
						fill="none"
						stroke="#2563eb"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						role="img"
						aria-label="Podium Logo"
					>
						<title>Podium Logo</title>
						<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />

						<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
						<path d="M4 22h16" />
						<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
						<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
						<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
					</svg>
					<span
						style={{
							marginLeft: "20px",
							fontSize: "60px",
							fontWeight: "900",
							color: "#1e293b",
							letterSpacing: "-0.05em",
						}}
					>
						Podium
					</span>
				</div>
				<div
					style={{
						fontSize: "64px",
						fontWeight: "800",
						color: "#1e293b",
						textAlign: "center",
						lineHeight: 1.1,
						marginBottom: "20px",
					}}
				>
					{competition?.name || "Compétition de Gymnastique"}
				</div>
				<div
					style={{
						fontSize: "32px",
						color: "#64748b",
						fontWeight: "500",
						display: "flex",
						alignItems: "center",
					}}
				>
					{competition?.location && <span>📍 {competition.location}</span>}
					{competition?.startDate && (
						<span style={{ marginLeft: "30px" }}>
							📅 {new Date(competition.startDate).toLocaleDateString("fr-FR")}
						</span>
					)}
				</div>
			</div>
			<div
				style={{
					marginTop: "40px",
					fontSize: "28px",
					color: "white",
					fontWeight: "600",
					textTransform: "uppercase",
					letterSpacing: "0.1em",
				}}
			>
				Suivez les scores en direct sur podium.ch
			</div>
		</div>,
		{
			...size,
		},
	);
}
