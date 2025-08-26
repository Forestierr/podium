// app/admin/layout.tsx
"use client";

import React, { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider
} from "../../components/ui/sidebar";
import {
  Users,
  Trophy,
  Scale,
  Eye,
  Settings,
  Medal,
  UserCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { motion, AnimatePresence } from "motion/react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { id: "dashboard", label: "Tableau de bord", icon: Trophy },
  { id: "gymnasts", label: "Gymnastes", icon: Users },
  { id: "competitions", label: "Compétitions", icon: Medal },
  { id: "judges", label: "Juges", icon: UserCheck },
  { id: "scoring", label: "Notation", icon: Scale },
  { id: "results", label: "Résultats", icon: Eye },
  { id: "administration", label: "Administration", icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState("dashboard");

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="flex min-h-screen w-full bg-white">
        <AnimatePresence mode="wait">
          {sidebarOpen && (
            <motion.div
              initial={{ x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -320, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <Sidebar className="w-80 shadow-xl border-r-0 bg-gradient-to-b from-blue-500 to-purple-600 text-white">
                <SidebarHeader className="p-6 flex items-center justify-between">
                  <h2 className="text-xl font-bold">Admin</h2>
                  {/* Bouton pour fermer la sidebar */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarOpen(false)}
                    className="h-10 w-10 p-0 hover:bg-white/20 rounded-xl transition-all"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                </SidebarHeader>

                <SidebarContent className="p-6">
                  <SidebarMenu className="space-y-3">
                    {menuItems.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <SidebarMenuItem>
                          <SidebarMenuButton
                            onClick={() => setCurrentPage(item.id)}
                            className={`w-full h-16 text-base px-6 rounded-xl transition-all hover:scale-[1.02] ${
                              currentPage === item.id
                                ? "bg-white/20 shadow-lg"
                                : "hover:bg-white/10"
                            }`}
                          >
                            <item.icon className="w-6 h-6" />
                            <span className="ml-4">{item.label}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      </motion.div>
                    ))}
                  </SidebarMenu>
                </SidebarContent>
              </Sidebar>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Contenu principal */}
        <main className="flex-1 p-8 bg-white">
          {/* Bouton pour rouvrir la sidebar quand elle est fermée */}
          {!sidebarOpen && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="fixed top-6 left-6 h-12 w-12 p-0 rounded-xl bg-blue-500/80 text-white shadow-lg hover:bg-blue-600 transition-all z-50"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          )}
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
