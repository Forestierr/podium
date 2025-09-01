"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { ScoreEditModal } from "~/components/ScoreEditModal";

import type { Id } from "../../../../../../convex/_generated/dataModel";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";

interface GymnastWithScore {
  id: string;
  lastName: string;
  firstName: string;
  category: string;
  score1: number;
  score2: number;
  average: number;
}

export default function CompetitionEditPage() {
  const { competitions_id } = useParams();

  //Query Convex pour récupérer les gymnastes
  const gymnasts = useQuery(api.competitions.gymnastsWithScores, {
	competitionId: competitions_id as Id<"competition">,
  });

  //Mutations Convex
  const updateScoreMutation = useMutation(api.competitions.updateScore);
  const validateAllMutation = useMutation(api.competitions.validateAll);

  const [selectedGymnast, setSelectedGymnast] = useState<GymnastWithScore | null>(null);

  //Sauvegarder un score
  const handleSaveScore = async (
	scoreId: Id<"score">,
	score1: number,
	score2: number
  ) => {
	await updateScoreMutation({ scoreId, score1, score2 });
	setSelectedGymnast(null);
  };
  
  

  //Valider tous les scores
  const handleValidateAll = async () => {
	if (!competitions_id) return;
  
	await validateAllMutation({
	  competitionId: competitions_id as Id<"competition">,
	});
	alert("Tous les résultats ont été validés !");
  };
  

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen p-10 bg-gray-50 text-gray-900"
    >
      <h1 className="text-4xl font-bold mb-8 tracking-tight">
        Éditer les scores – Compétition {competitions_id}
      </h1>

      <div className="mb-8 flex justify-end">
        <Button
          onClick={handleValidateAll}
          className="bg-green-600 hover:bg-green-700 text-white rounded-xl px-6 py-2 shadow-md transition"
        >
          Valider tous les scores
        </Button>
      </div>

      {!gymnasts ? (
        <p className="text-lg text-gray-600">Chargement des gymnastes...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {gymnasts.map((g) => (
            <motion.div
              key={g.id}
              whileHover={{ scale: 1.02 }}
              className="border rounded-2xl p-6 bg-white shadow-sm hover:shadow-lg transition"
            >
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="font-semibold text-lg">{g.lastName} {g.firstName}</p>
                  <Badge className="bg-gray-200 text-gray-900">{g.category}</Badge>
                </div>
                <Button
                  size="sm"
                  onClick={() => setSelectedGymnast(g)}
                  className="rounded-lg border border-gray-300 text-gray-900 bg-white hover:bg-gray-100 shadow-sm"
                >
                  Modifier
                </Button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Score 1</span>
                  <span className="font-medium">{g.score1}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Score 2</span>
                  <span className="font-medium">{g.score2}</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold">
                  <span>Moyenne</span>
                  <span>{g.average.toFixed(2)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {selectedGymnast && (
        <ScoreEditModal
          gymnast={selectedGymnast}
          onClose={() => setSelectedGymnast(null)}
          onSave={handleSaveScore}
        />
      )}
    </motion.div>
  );
}
