"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Trophy, Users, Scale, Eye, Medal, UserCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

const adminSections = [
  { id: "competitions", label: "Compétitions", icon: Trophy, path: "/admin/competition" },
  { id: "gymnasts", label: "Gymnastes", icon: Users, path: "/admin/competition/1/athletes" },
  { id: "judges", label: "Juges", icon: UserCheck, path: "/admin/competition/1/assign-judges" },
  { id: "scoring", label: "Notation", icon: Scale, path: "/admin/competition/1/result" },
  { id: "results", label: "Résultats", icon: Eye, path: "/admin/competition/1/result/category/1" },
];

export default function AdminHomePage() {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Tableau de bord Admin</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {adminSections.map((section, i) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card
              className="cursor-pointer hover:scale-105 transition-transform rounded-xl shadow-lg bg-gradient-to-r from-blue-400 to-purple-500 text-white"
              onClick={() => router.push(section.path)}
            >
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <section.icon className="w-6 h-6" />
                  <span>{section.label}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm opacity-80">
                  Accédez à la gestion de {section.label.toLowerCase()}.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
