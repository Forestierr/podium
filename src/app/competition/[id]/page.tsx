"use client";
import React from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Calendar, MapPin } from "lucide-react";

export default function Page() {
    const getStatusColor = (status: string) => {
        switch (status) {
        case "En cours":
            return "bg-green-100 text-green-800";
        case "À venir":
            return "bg-blue-100 text-blue-800";
        case "Terminée":
            return "bg-gray-100 text-gray-800";
        default:
            return "bg-gray-100 text-gray-800";
        }
    }

    const getStatus = (startDate: string, endDate: string) => {
        const now = new Date();
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (now < start) return "À venir";
        if (now > end) return "Terminée";
        return "En cours";
    };

	const competitions = useQuery(api.competitions.listCompetitions);

	if (competitions === undefined) {
    	return <div className="text-black">Loading...</div>;
	}
	if (competitions.length === 0) {
		return <div className="text-black">Aucune compétition disponible pour le moment.</div>;
	}

	return (
        <div className="space-y-4">
            {competitions.map((competition) => (
            <Card key={competition._id} className="hover:shadow-md transition-shadow text-black">
                <Link key={competition._id} href={`/competitions/${competition._id}`} className="no-underline">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                            <CardTitle className="text-xl">{competition.name}</CardTitle>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                <div className="flex items-center space-x-1">
                                <Calendar className="w-4 h-4" />
                                <span>{new Date(competition.startDate).toLocaleDateString('fr-FR', { 
                                    weekday: 'long', 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                })}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                <MapPin className="w-4 h-4" />
                                <span>{competition.location}</span>
                                </div>
                            </div>
                            </div>
                            <Badge className={getStatusColor(getStatus(competition.startDate, competition.endDate))}>
                                {getStatus(competition.startDate, competition.endDate)}
                            </Badge>
                        </div>
                        <CardContent className="">
                        </CardContent>
                    </CardHeader>
                </Link>
            </Card>
            ))}
      </div>
	);
}
