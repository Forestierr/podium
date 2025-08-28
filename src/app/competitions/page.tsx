"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { motion } from "framer-motion";

interface Competition {
  id: string;
  name: string;
  date: string;
  location: string;
}

// Données mock pour l'instant
const mockCompetitions: Competition[] = [
  { id: "c1", name: "Championnat régional", date: "2025-09-15", location: "Lausanne" },
  { id: "c2", name: "Coupe nationale", date: "2025-10-01", location: "Genève" },
  { id: "c3", name: "Tournoi international", date: "2025-11-05", location: "Zurich" },
];

export default function CompetitionsPage() {
  return (
    <motion.div
	initial={{ opacity: 1 }}
	animate={{ opacity: 1 }}
	transition={{ duration: 0.6 }}
	className="space-y-8 bg-white"
	>

      <h1 className="text-3xl font-bold mb-6">Compétitions en cours</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockCompetitions.map((competition, i) => (
          <motion.div
            key={competition.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="rounded-xl shadow-lg bg-white cursor-pointer hover:shadow-2xl transition-shadow">
              <CardHeader>
                <CardTitle>{competition.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Date : {competition.date}</p>
                <p>Lieu : {competition.location}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
