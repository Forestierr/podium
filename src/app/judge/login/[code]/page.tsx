"use client";

import React, { useState } from "react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";

interface JudgeLoginPageProps {
  params: { code: string };
}

export default function JudgeLoginPage({ params }: JudgeLoginPageProps) {
  const [password, setPassword] = useState("");

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
      <Card className="w-full max-w-md rounded-xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-center">Login Juge</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Code du juge</label>
            <input
              type="text"
              value={params.code}
              disabled
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-gray-100 text-gray-700"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <Button className="w-full py-2 rounded-xl">Se connecter</Button>
        </CardContent>
      </Card>
    </div>
  );
}
