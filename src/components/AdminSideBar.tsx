"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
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
import { Button } from "./ui/button";

interface AdminSidebarProps {
  currentPage: string;
  competitionId?: string; // facultatif pour certaines pages comme la liste des compétitions
}

export default function AdminSidebar({ currentPage, competitionId }: AdminSidebarProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    {
      id: "dashboard",
      label: "Tableau de bord",
      icon: Trophy,
      getPath: () => competitionId ? `/admin/competitions/${competitionId}` : "#",
    },
    {
      id: "gymnasts",
      label: "Gymnastes",
      icon: Users,
      getPath: () => competitionId ? `/admin/competitions/${competitionId}/athletes` : "#",
    },
    {
      id: "competitions",
      label: "Compétitions",
      icon: Medal,
      getPath: () => `/admin/competitions`,
    },
    {
      id: "judges",
      label: "Juges",
      icon: UserCheck,
      getPath: () => competitionId ? `/admin/competitions/${competitionId}/assign-judges` : "#",
    },
    {
      id: "scoring",
      label: "Notation",
      icon: Scale,
      getPath: () => competitionId ? `/admin/competitions/${competitionId}/result` : "#",
    },
    {
      id: "results",
      label: "Résultats",
      icon: Eye,
      getPath: () =>
        competitionId ? `/admin/competitions/${competitionId}/result/category/1` : "#",
    },
    {
      id: "administration",
      label: "Administration",
      icon: Settings,
      getPath: () => "#",
    },
  ];

  const handleNavigate = (getPath: () => string) => {
    const path = getPath();
    if (path !== "#") router.push(path);
  };

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-72 fixed top-0 left-0 h-full bg-gradient-to-b from-blue-500 to-purple-600 shadow-xl z-40 rounded-tr-2xl rounded-br-2xl"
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
              <motion.nav
                className="flex-1 px-4 space-y-3 mt-6"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {menuItems.map((item, i) => (
                  <motion.button
                    key={item.id}
                    layout
                    onClick={() => handleNavigate(item.getPath)}
                    className={`flex items-center w-full p-4 rounded-xl transition-all duration-200
                      ${currentPage === item.id ? "bg-white/20 shadow-lg" : "hover:bg-white/10"}
                    `}
                    whileHover={{ scale: 1.03 }}
                  >
                    <item.icon className="w-6 h-6 text-white" />
                    <span className="ml-4 text-white font-medium">{item.label}</span>
                  </motion.button>
                ))}
              </motion.nav>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bouton pour rouvrir la sidebar */}
      {!sidebarOpen && (
        <Button
          variant="ghost"
          className="fixed top-6 left-6 p-3 rounded-xl bg-blue-500/80 text-white shadow-lg hover:bg-blue-600 z-50"
          onClick={() => setSidebarOpen(true)}
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      )}
    </>
  );
}
