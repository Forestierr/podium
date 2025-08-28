"use client";

import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { User } from "lucide-react";

interface GymnastCardProps {
  name: string;
  club: string;
  category: string;
  level: string;
  age: number;
  events: string[];
  status: string;
  onAssign?: () => void; // facultatif pour admin
}

export default function GymnastCard({
  name,
  club,
  category,
  level,
  age,
  events,
  status,
  onAssign,
}: GymnastCardProps) {
  return (
    <Card className="hover:shadow-2xl transition-all rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-lg text-gray-900">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center shadow-inner">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{name}</h3>
              <p className="text-gray-900 text-sm">{club}</p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-gray-900">
            <div className="text-center">
              <p className="text-sm font-medium">{category}</p>
              <p className="text-xs">Niveau {level}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">{age} ans</p>
              <p className="text-xs">{events.length} épreuves</p>
            </div>
            <Badge
              variant={status === "Inscrite" ? "default" : "secondary"}
              className={`px-3 py-1 rounded-full shadow-sm ${
                status === "Inscrite"
                  ? "bg-green-100 text-green-800"
                  : "bg-orange-100 text-orange-700"
              }`}
            >
              {status}
            </Badge>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t text-gray-900">
          <p className="text-xs mb-2">Épreuves :</p>
          <div className="flex flex-wrap gap-2">
            {events.map((event, i) => (
              <Badge
                key={i}
                variant="outline"
                className="text-xs px-2 py-1 rounded-lg text-gray-900"
              >
                {event}
              </Badge>
            ))}
          </div>
        </div>

        {onAssign && (
          <button
            onClick={onAssign}
            className="mt-4 w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition"
          >
            Assigner
          </button>
        )}
      </CardContent>
    </Card>
  );
}
