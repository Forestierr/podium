import type { Metadata } from "next";
import type React from "react";
import AdminLayoutClient from "./AdminLayoutClient";

export const metadata: Metadata = {
	title: {
		default: "Administration",
		template: "%s | Administration | Podium",
	},
	description: "Interface d'administration de Podium",
};

interface AdminLayoutProps {
	children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
	return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
