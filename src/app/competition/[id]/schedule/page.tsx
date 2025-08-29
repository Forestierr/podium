"use client";
import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const [limit, setLimit] = useState(20);

    const competition = useQuery(api.competitions.getCompetition, { competitionId: id });
    const results = useQuery(api.results.liveResults, { competitionId: id, limit });

    // Simule l'état de connexion (remplace par ta logique réelle si besoin)
    const isConnected = results !== undefined;

    return (
        <div className="max-w-2xl mx-auto py-10">
            <div className="mb-6 flex flex-col gap-2">
                <h1 className="text-2xl font-bold">
                    {competition ? competition.name : "Chargement..."}
                </h1>
                <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        isConnected ? "bg-green-500 text-white" : "bg-red-500 text-white"
                    }`}
                >
                    {isConnected ? "Connecté au live" : "Déconnecté"}
                </span>
                <label className="mt-2 flex items-center gap-2">
                    Afficher&nbsp;
                    <select
                        className="border rounded px-2 py-1"
                        value={limit}
                        onChange={(e) => setLimit(Number(e.target.value))}
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                    &nbsp;derniers résultats
                </label>
            </div>
            {results === undefined ? (
                <div>Chargement des résultats...</div>
            ) : results.length === 0 ? (
                <div>Aucun résultat en live pour le moment.</div>
            ) : (
                <ul className="space-y-4">
                    {results.map((res: any) => (
                        <li key={res._id} className="bg-white rounded shadow p-4 flex justify-between items-center">
                            <div>
                                <div className="font-semibold">{res.athleteName}</div>
                                <div className="text-gray-600 text-sm">
                                    {res.apparatus} — {res.score}
                                </div>
                            </div>
                            <div className="text-xs text-gray-500">
                                {new Date(res.timestamp).toLocaleTimeString()}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}