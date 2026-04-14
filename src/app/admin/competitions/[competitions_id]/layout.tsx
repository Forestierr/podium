"use client";

import { motion } from "framer-motion";
import {
	CalendarCheck,
	ChevronLeft,
	Medal,
	Settings,
	Trophy,
	UserCheck,
	Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import type React from "react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface AdminCompetitionLayoutProps {
	children: React.ReactNode;
}

export default function AdminCompetitionLayout({
	children,
}: AdminCompetitionLayoutProps) {
	const params = useParams();
	const competitions_id = params?.competitions_id as string;
	const router = useRouter();
	const pathname = usePathname();

	const menuItems = [
		{
			id: "overview",
			label: "Vue d'ensemble",
			icon: Medal,
			href: `/admin/competitions/${competitions_id}`,
		},
		{
			id: "gymnasts",
			label: "Gymnastes",
			icon: Users,
			href: `/admin/competitions/${competitions_id}/athletes`,
		},
		{
			id: "judges",
			label: "Juges",
			icon: UserCheck,
			href: `/admin/competitions/${competitions_id}/assign-judges`,
		},
		{
			id: "results",
			label: "Résultats",
			icon: Trophy,
			href: `/admin/competitions/${competitions_id}/results`,
		},
		{
			id: "schedule",
			label: "Horaires",
			icon: CalendarCheck,
			href: `/admin/competitions/${competitions_id}/schedule`,
		},
		{
			id: "edit",
			label: "Paramètres",
			icon: Settings,
			href: `/admin/competitions/${competitions_id}/edit`,
		},
	];

	return (
		<div className="space-y-6">
			{/* Sub-header navigation */}
			<div className="flex flex-col space-y-4">
				<div className="flex items-center space-x-2">
					<Button variant="ghost" size="sm" asChild className="-ml-2">
						<Link href="/admin/competitions">
							<ChevronLeft className="h-4 w-4 mr-1" /> Retour aux compétitions
						</Link>
					</Button>
				</div>

				<div className="border-b border-border">
					<nav className="flex space-x-1 overflow-x-auto pb-px">
						{menuItems.map((item) => {
							const isActive = pathname === item.href;
							return (
								<Link
									key={item.id}
									href={item.href}
									title={item.label}
									className={cn(
										"flex items-center justify-center px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
										isActive
											? "border-primary text-primary"
											: "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
									)}
								>
									<item.icon className="w-5 h-5" />
									<span className="sr-only">{item.label}</span>
								</Link>
							);
						})}
					</nav>
				</div>
			</div>

			<main className="animate-in fade-in slide-in-from-bottom-2 duration-500">
				{children}
			</main>
		</div>
	);
}
