"use client";

import { useState } from "react";
import React from "react";
import AdminSidebar from "~/components/AdminSideBar";

interface CompetitionLayoutProps {
	children: React.ReactNode;
	params: Promise<{ competitions_id: string }>;
}

export default function CompetitionLayout({
	children,
	params,
}: CompetitionLayoutProps) {
	const [sidebarOpen, setSidebarOpen] = useState(true);
	const { competitions_id } = React.use(params);

	return (
		<div className="flex min-h-screen bg-gray-50 relative overflow-hidden">
			{/* Sidebar */}
			<AdminSidebar
				currentPage="dashboard"
				competitionId={competitions_id}
				sidebarOpen={sidebarOpen}
				setSidebarOpen={setSidebarOpen}
			/>

			{/* Main content */}
			<main className="flex-1 p-8 transition-all duration-500 ease-in-out">
				<div className="w-full max-w-7xl">{children}</div>
			</main>
		</div>
	);
}
