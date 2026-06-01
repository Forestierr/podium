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

export default async function Image({
	params,
}: { params: { athelte_id: string } }) {
	const gymnast = await fetchQuery(api.gymnast.getGymnastDetails, {
		gymnastId: params.athelte_id as Id<"gymnast">,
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
					<div
						style={{
							width: "100px",
							height: "100px",
							borderRadius: "50px",
							background: "#f1f5f9",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: "40px",
							fontWeight: "bold",
							color: "#2563eb",
						}}
					>
						{gymnast?.firstName?.[0]}
						{gymnast?.lastName?.[0]}
					</div>
					<span
						style={{
							marginLeft: "24px",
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
						fontSize: "72px",
						fontWeight: "900",
						color: "#1e293b",
						textAlign: "center",
						lineHeight: 1.1,
						marginBottom: "10px",
					}}
				>
					{gymnast ? `${gymnast.firstName} ${gymnast.lastName}` : "Athlète"}
				</div>
				<div
					style={{
						fontSize: "36px",
						color: "#2563eb",
						fontWeight: "700",
						marginBottom: "20px",
					}}
				>
					{gymnast?.categoryName || "Gymnastique"}
				</div>
				<div
					style={{
						fontSize: "32px",
						color: "#64748b",
						fontWeight: "500",
					}}
				>
					🏢 {gymnast?.clubName || "Club de gymnastique"}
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
				Profil et palmarès sur podium.ch
			</div>
		</div>,
		{
			...size,
		},
	);
}
