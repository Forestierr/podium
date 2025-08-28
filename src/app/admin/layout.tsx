"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Trophy,
  Users,
  Medal,
  UserCheck,
  Scale,
  Eye,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "~/components/ui/button";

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
    <div className="flex min-h-screen bg-gray-50 relative">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="w-72 fixed top-0 left-0 h-full bg-gradient-to-b from-blue-500 to-purple-600 shadow-lg z-40 rounded-tr-2xl rounded-br-2xl"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6">
                <h2 className="text-white text-2xl font-bold">Admin</h2>
                <Button
                  variant="ghost"
                  className="p-2 hover:bg-white/20 rounded-xl"
                  onClick={() => setSidebarOpen(false)}
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </Button>
              </div>

              {/* Menu */}
              <motion.div
                className="flex-1 px-4 space-y-3 mt-6"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {menuItems.map((item) => (
                  <motion.button
                    key={item.id}
                    layout
                    onClick={() => setCurrentPage(item.id)}
                    className={`flex items-center w-full p-4 rounded-xl transition-all duration-200
                      ${currentPage === item.id ? "bg-white/20 shadow-lg" : "hover:bg-white/10"}
                    `}
                    whileHover={{ scale: 1.03 }}
                  >
                    <item.icon className="w-6 h-6 text-white" />
                    <span className="ml-4 text-white font-medium">{item.label}</span>
                  </motion.button>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <motion.main
        className={`flex-1 p-8 transition-all duration-400 ease-in-out ${
          sidebarOpen ? "ml-72" : "ml-0"
        }`}
      >
        {!sidebarOpen && (
          <Button
            variant="ghost"
            className="fixed top-6 left-6 p-3 rounded-xl bg-blue-500/80 text-white shadow-lg hover:bg-blue-600 z-50"
            onClick={() => setSidebarOpen(true)}
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        )}
        {children}
      </motion.main>
    </div>
  );
}
