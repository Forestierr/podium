"use client";

import {
	ArrowLeftIcon,
	History,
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
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface AdminLayoutClientProps {
	children: React.ReactNode;
}

const navItems = [
	{ name: "Dashboard", href: "/admin", icon: LayoutDashboard },
	{ name: "Compétitions", href: "/admin/competitions", icon: Trophy },
	{ name: "Juges", href: "/admin/judges", icon: Users },
	{ name: "Gymnastes", href: "/admin/gymnasts", icon: UserCircle },
	{ name: "Logs d'Audit", href: "/admin/logs", icon: History },
];

const isNavItemActive = (pathname: string, href: string) => {
	if (href === "/admin") return pathname === "/admin";
	return pathname === href || pathname.startsWith(`${href}/`);
};

export default function AdminLayoutClient({
	children,
}: AdminLayoutClientProps) {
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

			{/* Mobile Header & Menu */}
			<div className="flex flex-col flex-1">
				<header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
					<Link href="/admin" className="flex items-center space-x-2">
						<img
							src="/icon.svg"
							alt="Podium Logo"
							className="h-8 w-8 dark:invert"
						/>
						<span className="text-xl font-bold text-foreground">Podium</span>
					</Link>
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
					>
						{isMobileMenuOpen ? (
							<X className="h-6 w-6" />
						) : (
							<Menu className="h-6 w-6" />
						)}
					</Button>
				</header>

				{isMobileMenuOpen && (
					<nav className="md:hidden p-4 space-y-2 border-b border-border bg-card animate-in slide-in-from-top duration-200">
						<Link
							href="/competition"
							className="flex items-center space-x-3 px-3 py-2 text-sm font-medium text-muted-foreground"
							onClick={() => setIsMobileMenuOpen(false)}
						>
							<ArrowLeftIcon className="h-5 w-5" />
							<span>Retour aux compétitions</span>
						</Link>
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
											: "text-muted-foreground hover:bg-accent",
									)}
									onClick={() => setIsMobileMenuOpen(false)}
								>
									<item.icon className="h-5 w-5" />
									<span className="font-medium">{item.name}</span>
								</Link>
							);
						})}
						<Button
							variant="ghost"
							className="w-full justify-start text-muted-foreground hover:text-destructive"
							onClick={() => signOut({ callbackUrl: "/" })}
						>
							<LogOut className="mr-3 h-5 w-5" />
							Déconnexion
						</Button>
					</nav>
				)}

				{/* Main Content */}
				<main className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</main>
			</div>
		</div>
	);
}
