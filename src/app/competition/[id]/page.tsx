"use client";
import React from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import Link from "next/link";

function getStatusColor(status: string) {
    switch (status) {
        case "terminée":
            return "bg-gray-400 text-white";
        case "en cours":
            return "bg-green-500 text-white";
        case "à venir":
            return "bg-blue-500 text-white";
        default:
            return "bg-gray-200 text-gray-800";
    }
}

export default function Page() {
	const competitions = useQuery(api.competitions.listCompetitions);

	if (competitions === undefined) {
    	return <div>Loading...</div>;
	}
	if (competitions.length === 0) {
		return <div>Aucune compétition disponible pour le moment.</div>;
	}

	return (
		<div className="max-w-3xl mx-auto py-10 text-black">
            <h1 className="text-3xl font-bold mb-8">Liste des compétitions</h1>
            <ul className="space-y-6">
                {competitions.map((comp: any) => (
                    <li
                        key={comp.id}
                        className="flex items-center justify-between bg-white rounded-lg shadow p-6"
                    >
                        <div>
                            <div className="text-xl font-semibold">{comp.name}</div>
                            <div className="text-gray-600">{comp.date}</div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                                    comp.status
                                )}`}
                            >
                                {comp.status}
                            </span>
							<button className="bg-purple-600 text-white px-3 py-1 rounded hover:bg-purple-700 transition">
								Voir l'horaire
							</button>
                            <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition">
                                Résultats
                            </button>
                            <Link href={`/competitions/${comp.id}/live`}>
                                <button className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition">
                                    Résultats live
                                </button>
                            </Link>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
	);
}
