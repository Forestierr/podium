"use client";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

import { motion } from "framer-motion";
import { CalendarCheck, Medal, Scale, TvMinimalPlay } from "lucide-react";

import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

interface CompetitionLayoutProps {
	children: React.ReactNode;
	params: Promise<{ id: string }>;
}

export default function CompetitionLayout({
	children,
	params,
}: CompetitionLayoutProps) {
	const { id } = React.use(params);

	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: id as Id<"competition">,
	});

	const menuItems = [
		{
			id: "competitions",
			label: "Compétitions",
			icon: Medal,
			getPath: () => "/competition",
		},
		{
			id: "live",
			label: "Live",
			icon: TvMinimalPlay,
			getPath: () =>
				competition ? `/competition/${competition._id}/live` : "#",
		},
		{
			id: "result",
			label: "Résultats",
			icon: Scale,
			getPath: () =>
				competition ? `/competition/${competition._id}/result` : "#",
		},
		{
			id: "schedule",
			label: "Horaires",
			icon: CalendarCheck,
			getPath: () =>
				competition ? `/competition/${competition._id}/schedule` : "#",
		},
	];

	const router = useRouter();
	const pathname = usePathname();

	const handleNavigate = (getPath: () => string) => {
		const path = getPath();
		if (path !== "#") {
			router.push(path);
		}
	};

	const getCurrentPageId = () => {
		// This uses 'pathname' to identify the current page
		if (pathname.endsWith("/competition")) return "competition";
		if (pathname.endsWith("/live")) return "live";
		if (pathname.endsWith("/live-tv")) return "live-tv";
		if (pathname.endsWith("/result-tv")) return "result-tv";
		if (pathname.endsWith("/result")) return "result";
		if (pathname.endsWith("/schedule")) return "schedule";
		return "";
	};

	const currentPage = getCurrentPageId();
	const isTV = currentPage === "live-tv" || currentPage === "result-tv";

	return (
		<div className="min-h-screen">
			<Header className={isTV ? "hidden" : ""}>
				{menuItems.map((item) => (
					<motion.button
						key={item.id}
						layout
						onClick={() => handleNavigate(item.getPath)}
						className={
							"flex items-center w-full py-2 px-3 rounded-xl transition-all duration-200"
						}
						whileHover={{ scale: 1.03 }}
					>
						<item.icon className="w-4 h-4 text-foreground dark:text-foreground" />
						<span
							className={`ml-3 text-foreground dark:text-foreground font-medium ${
								currentPage === item.id
									? "text-primary dark:text-primary font-bold "
									: "text-foreground dark:text-foreground font-medium"
							}`}
						>
							{item.label}
						</span>
					</motion.button>
				))}
			</Header>
			<main
				className={
					isTV
						? "min-h-screen"
						: "mx-auto max-w-7xl my-5 px-4 sm:px-6 lg:px-8 min-h-screen"
				}
			>
				{children}
			</main>
			<Footer className={isTV ? "hidden" : ""} />
		</div>
	);
}
