"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { motion } from "framer-motion";

// Mock data par défaut
const defaultStats = [
  { title: "Compétitions en cours", value: "3" },
  { title: "Gymnastes inscrits", value: "124" },
  { title: "Juges connectés", value: "8/12" },
];

interface HomePageProps {
  stats?: { title: string; value: string }[]; // On peut passer des vraies données ici
}

export default function HomePage({ stats = defaultStats }: HomePageProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      <h1 className="text-4xl font-bold mb-6">Bienvenue sur Gymnastics Manager</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Suivez les compétitions, les scores et les athlètes en temps réel.
      </p>

      {/* Cards statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
          >
            <Card className="rounded-xl shadow-md bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>{stat.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
