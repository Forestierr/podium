"use client";

import type React from "react";

interface AdminNoSidebarLayoutProps {
	children: React.ReactNode;
}

export default function AdminNoSidebarLayout({
	children,
}: AdminNoSidebarLayoutProps) {
	return (
		<div className="flex flex-col min-h-screen">
			{/* Main content */}
			<main className="flex-1">{children}</main>
		</div>
	);
}
