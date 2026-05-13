import type { Metadata } from "next";
import AdminDashboardClient from "./AdminDashboardClient";

export const metadata: Metadata = {
	title: "Dashboard",
	description: "Vue d'ensemble de l'administration de Podium",
};

export default function AdminDashboard() {
	return <AdminDashboardClient />;
}
