"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import GymnastCard from "~/components/GymnastCard";

// mock gymnastes pour admin
const mockGymnasts = [
  { id: 1, name: "Emma Dubois", club: "Gym Lausanne", category: "Senior Féminin", level: "Élite", age: 18, events: ["Sol", "Saut", "Barres", "Poutre"], status: "Inscrite" },
  { id: 2, name: "Lucas Martin", club: "Club Genève", category: "Junior Masculin", level: "National", age: 16, events: ["Sol", "Anneaux", "Saut"], status: "Inscrite" },
  { id: 3, name: "Léa Moreau", club: "Gym Nyon", category: "Cadette", level: "Régional", age: 14, events: ["Sol", "Saut", "Poutre"], status: "En attente" },
];

export default function AdminGymnastsPage() {
  const [gymnasts, setGymnasts] = useState(mockGymnasts);

  const handleAssign = (id: number) => {
    alert(`Assigner le gymnaste ${id} à cette compétition`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="px-6 py-10 grid gap-6"
    >
      {gymnasts.map((g) => (
        <GymnastCard
          key={g.id}
          {...g}
          onAssign={() => handleAssign(g.id)}
        />
      ))}
    </motion.div>
  );
}
