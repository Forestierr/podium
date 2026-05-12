import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "Podium - Notation de Gymnastique";
export const size = {
	width: 1200,
	height: 630,
};

export const contentType = "image/png";

export default async function Image() {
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
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					background: "white",
					borderRadius: "24px",
					padding: "40px",
					boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
				}}
			>
				<svg
					width="120"
					height="120"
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
					<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />{" "}
					<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
					<path d="M4 22h16" />
					<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
					<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
					<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
				</svg>
				<span
					style={{
						marginLeft: "24px",
						fontSize: "84px",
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
					marginTop: "48px",
					fontSize: "32px",
					color: "white",
					fontWeight: "500",
					textAlign: "center",
					maxWidth: "800px",
					lineHeight: 1.4,
				}}
			>
				La plateforme de référence pour la notation et la gestion des
				compétitions de gymnastique en temps réel.
			</div>
		</div>,
		{
			...size,
		},
	);
}
