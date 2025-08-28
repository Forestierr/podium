"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

interface Judge {
  id: string;
  name: string;
  email: string;
}

const mockJudges: Judge[] = [
  { id: "j1", name: "Alice Dupont", email: "alice@example.com" },
  { id: "j2", name: "Bob Martin", email: "bob@example.com" },
  { id: "j3", name: "Charlie Durand", email: "charlie@example.com" },
];

export default function AssignJudgesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Assigner des juges</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockJudges.map((judge) => (
          <Card key={judge.id} className="rounded-xl shadow-md hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>{judge.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Email : {judge.email}</p>
              <Button
                variant="secondary"
                className="mt-3 w-full"
                onClick={() => alert(`Assigner ${judge.name} à cette compétition`)}
              >
                Assigner
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        className="mt-6 bg-purple-600 text-white hover:bg-purple-700"
        onClick={() => alert("Générer un lien d'invitation pour les juges")}
      >
        Générer lien d’invitation
      </Button>
    </div>
  );
}
