"use client";

import { usePathname, useRouter } from "next/navigation";
import React from "react";

import { motion } from "framer-motion";
import {
	CalendarCheck,
	CheckCircle2,
	Medal,
	Scale,
	UserCheck,
	Users,
} from "lucide-react";

import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

interface AdminCompetitionLayoutProps {
	children: React.ReactNode;
	params: Promise<{ competitions_id: string }>;
}

export default function AdminCompetitionLayout({
	children,
	params,
}: AdminCompetitionLayoutProps) {
	const { competitions_id } = React.use(params);

	const menuItems = [
		{
			id: "competitions",
			label: "Compétitions",
			icon: Medal,
			getPath: () => "/admin/competitions",
		},
		{
			id: "gymnasts",
			label: "Gymnastes",
			icon: Users,
			getPath: () =>
				competitions_id
					? `/admin/competitions/${competitions_id}/athletes`
					: "#",
		},
		{
			id: "judges",
			label: "Juges",
			icon: UserCheck,
			getPath: () =>
				competitions_id
					? `/admin/competitions/${competitions_id}/assign-judges`
					: "#",
		},
		{
			id: "scoring",
			label: "Notation",
			icon: Scale,
			getPath: () =>
				competitions_id ? `/admin/competitions/${competitions_id}/result` : "#",
		},

		{
			id: "edit",
			label: "Résultats",
			icon: CheckCircle2,
			getPath: () =>
				competitions_id
					? `/admin/competitions/${competitions_id}/results`
					: "#",
		},
		{
			id: "schedule",
			label: "Horaires",
			icon: CalendarCheck,
			getPath: () =>
				competitions_id
					? `/admin/competitions/${competitions_id}/schedule`
					: "#",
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
		if (pathname.endsWith("/athletes")) return "gymnasts";
		if (pathname.endsWith("/assign-judges")) return "judges";
		if (pathname.endsWith("/result")) return "scoring";
		if (pathname.endsWith("/results")) return "edit";
		return "";
	};

	const currentPage = getCurrentPageId();

	return (
		<div className="min-h-screen bg-white">
			<Header>
				{menuItems.map((item) => (
					<motion.button
						key={item.id}
						layout
						onClick={() => handleNavigate(item.getPath)}
						className={`flex items-center w-full py-2 px-3 rounded-xl transition-all duration-200
                      ${
												currentPage === item.id
													? "bg-black/20 shadow-lg"
													: "hover:bg-black/10"
											}
                    `}
						whileHover={{ scale: 1.03 }}
					>
						<item.icon className="w-4 h-4 text-black" />
						<span className="ml-3 text-black font-medium">{item.label}</span>
					</motion.button>
				))}
			</Header>
			<main>{children}</main>
			<Footer />
		</div>
	);
}
