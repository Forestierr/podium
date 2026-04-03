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
			className="flex"
		>
			<Card className="w-full max-w-2xl shadow-2xl rounded-3xl">
				<CardHeader className="pb-8 border-b border-gray-100">
					<CardTitle className="text-3xl font-extrabold text-center">
						Créer une nouvelle compétition
					</CardTitle>
				</CardHeader>
				<form onSubmit={handleSubmit}>
					<CardContent className="space-y-10 pt-10">
						{/* Nom */}
						<div className="space-y-2">
							<Label
								htmlFor="name"
								className="text-lg font-medium"
							>
								Nom
							</Label>
							<Input
								id="name"
								className="text-gray-900 rounded-xl border-gray-300"
								placeholder="Ex: Master 1 - Lausanne - 2026"
								value={form.name}
								onChange={(e) => handleChange("name", e.target.value)}
								required
							/>
						</div>

						{/* Lieu */}
						<div className="space-y-2">
							<Label
								htmlFor="location"
								className="text-lg font-medium"
							>
								Lieu
							</Label>
							<Input
								id="location"
								className="rounded-xl border-gray-300 focus:ring-2 focus:ring-purple-400"
								placeholder="Ex: Lausanne - Salle Omnisports"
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
									className="text-lg font-medium"
								>
									Date début
								</Label>
								<Input
									id="startDate"
									type="date"
									className="rounded-xl border-gray-300"
									value={form.startDate}
									onChange={(e) => handleChange("startDate", e.target.value)}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label
									htmlFor="endDate"
									className="text-lg font-medium"
								>
									Date fin
								</Label>
								<Input
									id="endDate"
									type="date"
									className="rounded-xl border-gray-300"
									value={form.endDate}
									onChange={(e) => handleChange("endDate", e.target.value)}
									required
								/>
							</div>
						</div>

						{/* Région */}
						<div className="space-y-2">
							<Label className="text-lg font-medium">
								Région
							</Label>
							<Select onValueChange={(v) => handleChange("region", v)} required>
								<SelectTrigger className="rounded-xl border-gray-300">
									<SelectValue placeholder="Choisir une région" />
								</SelectTrigger>
								<SelectContent className="shadow-2xl border rounded-xl">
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
							<Label className="text-lg font-medium">Type</Label>
							<Select onValueChange={(v) => handleChange("type", v)} required>
								<SelectTrigger className="rounded-xl border-gray-300">
									<SelectValue placeholder="Choisir un type" />
								</SelectTrigger>
								<SelectContent className="shadow-2xl border rounded-xl">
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
							className="font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
						>
							Créer
						</Button>
						<Button
							type="button"
							variant={"outline"}
							onClick={() => router.replace("/admin/competitions")}
							className="ml-4 font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:bg-gray-300"
						>
							Retour
						</Button>
					</CardFooter>
				</form>
			</Card>
		</motion.div>
	);
}
