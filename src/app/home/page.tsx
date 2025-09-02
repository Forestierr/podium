"use client";

import { motion } from "framer-motion";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

// Mock data par défaut
const defaultStats = [
	{ title: "Compétitions en cours", value: "3" },
	{ title: "Gymnastes inscrits", value: "124" },
	{ title: "Juges connectés", value: "8/12" },
];

export default function HomePage() {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.6 }}
			className="space-y-8"
		>
			<h1 className="text-4xl font-bold mb-6">
				Bienvenue sur Gymnastics Manager
			</h1>
			<p className="text-lg text-muted-foreground mb-8">
				Suivez les compétitions, les scores et les athlètes en temps réel.
			</p>
		</motion.div>
	);
}
