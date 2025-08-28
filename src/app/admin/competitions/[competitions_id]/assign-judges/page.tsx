"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, CheckCircle, Clock, XCircle, Plus } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";

const mockJudges = [
  { id: "j1", name: "Alice Dupont", email: "alice@example.com", specialty: "Barres", status: "Actif", connected: true },
  { id: "j2", name: "Bob Martin", email: "bob@example.com", specialty: "Sol", status: "En pause", connected: false },
  { id: "j3", name: "Charlie Durand", email: "charlie@example.com", specialty: "Poutre", status: "Notant", connected: true },
];

export default function AssignJudgesPage() {
  const [judges, setJudges] = useState(mockJudges);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="relative min-h-screen text-gray-900 px-6 py-10 overflow-hidden"
    >
      {/* Background shapes */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-gray-50 via-white to-gray-100" />
      <div className="absolute top-32 left-1/4 w-96 h-96 bg-purple-400/20 blur-3xl rounded-full animate-pulse" />
      <div className="absolute bottom-20 right-1/3 w-96 h-96 bg-blue-400/20 blur-3xl rounded-full animate-pulse" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des juges</h1>
          <p className="text-gray-900 text-sm mt-1">
            Gérez les juges et leur statut en temps réel
          </p>
        </div>
        <Button className="flex items-center shadow-md hover:scale-105 transition-transform bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un juge
        </Button>
      </div>

      {/* Grid des juges */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {judges.map((judge, index) => (
          <motion.div
            key={judge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="hover:shadow-2xl transition-all duration-300 rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-lg text-gray-900">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-4 text-xl">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-7 h-7 text-blue-500" />
                  </div>
                  <span>{judge.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-900">Spécialité :</span>
                  <Badge variant="secondary" className="text-base px-4 py-2">{judge.specialty}</Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-900">Statut :</span>
                  <div className="flex items-center space-x-3">
                    {judge.status === "Actif" && <CheckCircle className="w-6 h-6 text-green-500" />}
                    {judge.status === "En pause" && <Clock className="w-6 h-6 text-yellow-500" />}
                    {judge.status === "Notant" && <CheckCircle className="w-6 h-6 text-blue-500 animate-pulse" />}
                    {judge.status === "Absent" && <XCircle className="w-6 h-6 text-red-500" />}
                    <span className="text-gray-900 text-base font-medium">{judge.status}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-base text-gray-900">Connexion :</span>
                  <Badge className={`text-base px-4 py-2 ${judge.connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {judge.connected ? "En ligne" : "Hors ligne"}
                  </Badge>
                </div>

                {/* Action buttons */}
                <div className="pt-4 border-t flex space-x-3">
                  <Button variant="outline" className="flex-1 h-12 text-base rounded-xl">
                    Modifier
                  </Button>
                  <Button variant="outline" className="flex-1 h-12 text-base rounded-xl">
                    Contacter
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
