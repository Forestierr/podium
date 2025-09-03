"use client";

import { useMutation } from "convex/react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";

import { api } from "convex/_generated/api";

export default function NewCompetitionPage() {
	const router = useRouter();
	const [form, setForm] = useState({
		name: "",
		location: "",
		startDate: "",
		endDate: "",
		region: "",
		type: "",
	});

	const createCompetition = useMutation(api.competitions.createCompetition);

	const handleChange = (field: string, value: string) => {
		setForm((prev) => ({ ...prev, [field]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			await createCompetition(form); // Call the mutation with form data
			router.push("/admin/competitions");
		} catch (error) {
			console.error("Failed to create competition:", error);
			// Optionally display an error message to the user
		}

		router.push("/admin/competitions");
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.6 }}
			className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-100 via-white to-purple-50 p-8"
		>
			<Card className="w-full max-w-2xl shadow-2xl rounded-3xl bg-white/95 backdrop-blur-md border border-purple-100">
				<CardHeader className="pb-8 border-b border-gray-100">
					<CardTitle className="text-3xl font-extrabold text-purple-700 text-center">
						Créer une nouvelle compétition
					</CardTitle>
				</CardHeader>
				<form onSubmit={handleSubmit}>
					<CardContent className="space-y-10 pt-10">
						{/* Nom */}
						<div className="space-y-2">
							<Label
								htmlFor="name"
								className="text-gray-900 text-lg font-medium"
							>
								Nom
							</Label>
							<Input
								id="name"
								className="text-gray-900 rounded-xl border-gray-300 focus:ring-2 focus:ring-purple-400"
								placeholder="Ex: Championnat régional"
								value={form.name}
								onChange={(e) => handleChange("name", e.target.value)}
								required
							/>
						</div>

						{/* Lieu */}
						<div className="space-y-2">
							<Label
								htmlFor="location"
								className="text-gray-900 text-lg font-medium"
							>
								Lieu
							</Label>
							<Input
								id="location"
								className="text-gray-900 rounded-xl border-gray-300 focus:ring-2 focus:ring-purple-400"
								placeholder="Ex: Lausanne"
								value={form.location}
								onChange={(e) => handleChange("location", e.target.value)}
								required
							/>
						</div>

						{/* Dates */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
							<div className="space-y-2">
								<Label
									htmlFor="startDate"
									className="text-gray-900 text-lg font-medium"
								>
									Date début
								</Label>
								<Input
									id="startDate"
									type="date"
									className="text-gray-900 rounded-xl border-gray-300 focus:ring-2 focus:ring-purple-400"
									value={form.startDate}
									onChange={(e) => handleChange("startDate", e.target.value)}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label
									htmlFor="endDate"
									className="text-gray-900 text-lg font-medium"
								>
									Date fin
								</Label>
								<Input
									id="endDate"
									type="date"
									className="text-gray-900 rounded-xl border-gray-300 focus:ring-2 focus:ring-purple-400"
									value={form.endDate}
									onChange={(e) => handleChange("endDate", e.target.value)}
									required
								/>
							</div>
						</div>

						{/* Région */}
						<div className="space-y-2">
							<Label className="text-gray-900 text-lg font-medium">
								Région
							</Label>
							<Select onValueChange={(v) => handleChange("region", v)} required>
								<SelectTrigger className="rounded-xl border-gray-300 text-gray-900 focus:ring-2 focus:ring-purple-400">
									<SelectValue placeholder="Choisir une région" />
								</SelectTrigger>
								<SelectContent className="bg-gray-900 text-white shadow-2xl border border-gray-700 rounded-xl">
									<SelectItem value="centre">Centre</SelectItem>
									<SelectItem value="nord">Nord</SelectItem>
									<SelectItem value="sud">Sud</SelectItem>
									<SelectItem value="est">Est</SelectItem>
									<SelectItem value="ouest">Ouest</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Type */}
						<div className="space-y-2">
							<Label className="text-gray-900 text-lg font-medium">Type</Label>
							<Select onValueChange={(v) => handleChange("type", v)} required>
								<SelectTrigger className="rounded-xl border-gray-300 text-gray-900 focus:ring-2 focus:ring-purple-400">
									<SelectValue placeholder="Choisir un type" />
								</SelectTrigger>
								<SelectContent className="bg-gray-900 text-white shadow-2xl border border-gray-700 rounded-xl">
									<SelectItem value="master1">Master 1</SelectItem>
									<SelectItem value="master2">Master 2</SelectItem>
									<SelectItem value="championnat-vaudois">
										Championnat Vaudois
									</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</CardContent>

					<CardFooter className="flex justify-center pt-10">
						<Button
							type="submit"
							className="bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 text-white font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
						>
							Créer
						</Button>
						<Button
							type="button"
							onClick={() => router.replace("/admin/competitions")}
							className="ml-4 bg-gray-200 text-gray-800 font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-gray-300"
						>
							Retour
						</Button>
					</CardFooter>
				</form>
			</Card>
		</motion.div>
	);
}
