"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";

export default function NewCompetitionPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");

  const handleCreate = () => {
    // Ici tu peux appeler ton API pour créer la compétition
    console.log({ name, date, location });

    // Puis rediriger vers le dashboard de la nouvelle compétition
    // Exemple : router.push(`/admin/competitions/${newCompetitionId}`)
    router.push("/admin/competitions"); // pour l'instant retour à la liste
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex justify-center items-start pt-12 px-4"
    >
      <Card className="w-full max-w-md shadow-lg rounded-xl border border-purple-200">
        <CardHeader className="bg-purple-100 rounded-t-xl">
          <CardTitle className="text-purple-700 text-xl font-bold">
            Créer une nouvelle compétition
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-6">
          <div className="flex flex-col">
            <Label htmlFor="name">Nom de la compétition</Label>
            <Input
              id="name"
              placeholder="Championnat régional"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="flex flex-col">
            <Label htmlFor="location">Lieu</Label>
            <Input
              id="location"
              placeholder="Lausanne"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <Button
            className="mt-4 bg-purple-500 hover:bg-purple-600 text-white"
            onClick={handleCreate}
          >
            Créer la compétition
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
