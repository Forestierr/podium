"use client";

import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import AdminSidebar from "../../../../components/AdminSideBar"; // ton composant sidebar déjà fait

const competitionSections = [
  { id: "judges", label: "Juges", path: "assign-judges" },
  { id: "scoring", label: "Notation", path: "result" },
  { id: "results", label: "Résultats", path: "result/category/1" },
];

export default function CompetitionDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const competitionIdParam = params?.competitions_id;

if (!competitionIdParam || Array.isArray(competitionIdParam)) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-gray-500 text-lg">Aucune compétition sélectionnée.</p>
    </div>
  );
}

const competitionId: string = competitionIdParam;


  const handleNavigate = (path: string) => {
    router.push(`/admin/competitions/${competitionId}/${path}`);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <AdminSidebar currentPage="dashboard" competitionId={competitionId} />

      {/* Contenu principal */}
      <motion.main
        className="flex-1 p-8 ml-72"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      >
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Tableau de bord - Compétition {competitionId}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {competitionSections.map((section, i) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card
                className="cursor-pointer hover:scale-105 transition-transform rounded-xl shadow-lg bg-gradient-to-r from-blue-400 to-purple-500 text-white"
                onClick={() => handleNavigate(section.path)}
              >
                <CardHeader>
                  <CardTitle>{section.label}</CardTitle>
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
      </motion.main>
    </div>
  );
}
