"use client";

import {
	ArrowBigLeft,
	ArrowLeftIcon,
	LayoutDashboard,
	LogOut,
	Menu,
	Trophy,
	UserCircle,
	Users,
	X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { useState } from "react";
import { L } from "vitest/dist/chunks/reporters.d.BFLkQcL6.js";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface AdminLayoutProps {
	children: React.ReactNode;
}

const navItems = [
	{ name: "Dashboard", href: "/admin", icon: LayoutDashboard },
	{ name: "Compétitions", href: "/admin/competitions", icon: Trophy },
	{ name: "Juges", href: "/admin/judges", icon: Users },
	{ name: "Gymnastes", href: "/admin/gymnasts", icon: UserCircle },
];

const isNavItemActive = (pathname: string, href: string) => {
	if (href === "/admin") return pathname === "/admin";

	return pathname === href || pathname.startsWith(`${href}/`);
};

export default function AdminLayout({ children }: AdminLayoutProps) {
	const pathname = usePathname();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	return (
		<div className="flex min-h-screen bg-background">
			{/* Desktop Sidebar */}
			<aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
				<div className="p-6">
					<Link href="/admin" className="flex items-center space-x-2">
						<img
							src="/icon.svg"
							alt="Podium Logo"
							className="h-8 w-8 dark:invert"
						/>
						<span className="text-xl font-bold text-foreground">
							Podium Admin
						</span>
					</Link>
				</div>

				<div className="px-1 pb-4 border-b border-border">
					<Link
						href="/competition"
						className="flex items-center space-x-3 px-6 py-3 text-sm font-small text-muted-foreground hover:text-accent-foreground rounded-lg transition-colors"
					>
						<ArrowLeftIcon className="h-5 w-5" />
						<span>Retour aux compétitions</span>
					</Link>
				</div>

				<nav className="flex-1 px-4 space-y-1">
					{navItems.map((item) => {
						const isActive = isNavItemActive(pathname, item.href);
						return (
							<Link
								key={item.name}
								href={item.href}
								className={cn(
									"flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
									isActive
										? "bg-primary text-primary-foreground"
										: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
								)}
							>
								<item.icon className="h-5 w-5" />
								<span className="font-medium">{item.name}</span>
							</Link>
						);
					})}
				</nav>

				<div className="p-4 border-t border-border">
					<Button
						variant="ghost"
						className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
						onClick={() => signOut({ callbackUrl: "/" })}
					>
						<LogOut className="mr-3 h-5 w-5" />
						Déconnexion
					</Button>
				</div>
			</aside>

			{/* Mobile Header */}
			<div className="md:hidden flex flex-col">
				<header className="flex flex-col-reverse items-center justify-between p-2 border-b border-border bg-card">
					{!isMobileMenuOpen ? (
						<div className="flex flex-col items-center justify-around flex-1 space-y-3">
							<Link
								href="/competition"
								className="p-2 rounded-lg transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
							>
								<ArrowLeftIcon className="h-5 w-5" />
							</Link>

							{navItems.map((item) => {
								const isActive = isNavItemActive(pathname, item.href);
								return (
									<Link
										key={item.name}
										href={item.href}
										className={cn(
											"p-2 rounded-lg transition-colors",
											isActive
												? "bg-primary text-primary-foreground"
												: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
										)}
									>
										<item.icon className="h-5 w-5" />
									</Link>
								);
							})}

							<hr />

							<Button
								variant="ghost"
								className="p-2 rounded-lg transition-colors text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
								onClick={() => signOut({ callbackUrl: "/" })}
							>
								<LogOut className="h-5 w-5" />
							</Button>
						</div>
					) : (
						<Link href="/admin" className="flex items-center space-x-2 p-2">
							<img
								src="/icon.svg"
								alt="Podium Logo"
								className="h-6 w-6 dark:invert"
							/>
							<span className="text-lg font-bold text-foreground">
								Podium Admin
							</span>
						</Link>
					)}
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
						className="ml-2"
					>
						{isMobileMenuOpen ? (
							<X className="h-6 w-6" />
						) : (
							<Menu className="h-6 w-6" />
						)}
					</Button>
				</header>

				{/* Mobile Nav */}
				{isMobileMenuOpen && (
					<nav className="p-4 space-y-2 border-b border-border bg-card">
						{navItems.map((item) => {
							const isDashboard = item.href === "/admin";
							const isActive = isDashboard
								? pathname === "/admin"
								: pathname === item.href ||
									pathname.startsWith(`${item.href}/`);
							return (
								<Link
									key={item.name}
									href={item.href}
									onClick={() => setIsMobileMenuOpen(false)}
									className={cn(
										"flex items-center space-x-3 px-3 py-3 rounded-lg transition-colors",
										isActive
											? "bg-primary text-primary-foreground"
											: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
									)}
								>
									<item.icon className="h-5 w-5" />
									<span className="font-medium">{item.name}</span>
								</Link>
							);
						})}
						<hr />
						<Button
							variant="ghost"
							className="w-full justify-start text-muted-foreground px-3 py-3 mt-2"
							onClick={() => signOut({ callbackUrl: "/" })}
						>
							<LogOut className="mr-3 h-5 w-5" />
							Déconnexion
						</Button>
					</nav>
				)}
			</div>

			{/* Main Content */}
			<main className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</main>
		</div>
	);
}
