"use client";

import { motion } from "framer-motion";
import { CheckCircle, Clock, Plus, User, XCircle } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
	DialogTrigger,
	DialogClose,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import { ScrollArea } from "~/components/ui/scroll-area";
import { toast } from "sonner";

import { signIn } from "next-auth/react";

import { api } from "convex/_generated/api";
import type { Id, Doc } from "convex/_generated/dataModel";
import React from "react";

interface AddJudgeDialogProps {
	competitionId: Id<"competition">;
	onJudgeInvited: () => void; // Callback to refresh the list of judges
}

function AddJudgeDialog({
	competitionId,
	onJudgeInvited,
}: AddJudgeDialogProps) {
	const [selectedJudgeIds, setSelectedJudgeIds] = useState<Id<"users">[]>([]);
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	// Query for judges already assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
	});
	const assignedJudgeIds = assignedJudges?.map((judge) => judge._id) || [];

	// Query for judges not yet assigned to this competition
	const availableJudges = useQuery(api.judge.listJudge, {
		ignoreJudgeIds: assignedJudgeIds,
	});

	const inviteJudgeMutation = useMutation(api.judge.inviteJudge);

	const handleCheckboxChange = (judgeId: Id<"users">, checked: boolean) => {
		setSelectedJudgeIds((prevSelected) =>
			checked
				? [...prevSelected, judgeId]
				: prevSelected.filter((id) => id !== judgeId),
		);
	};

	const handleInviteJudges = async () => {
		console.log("Inviting judges:", selectedJudgeIds);

		const invitationPromises = selectedJudgeIds.map(async (judgeId) => {
			// Find the full judge object from the availableJudges list
			const judgeToInvite = availableJudges?.find(
				(judge) => judge._id === judgeId,
			);

			if (!judgeToInvite) {
				console.warn(`Judge with ID ${judgeId} not found in available judges.`);
				return;
			}

			await inviteJudgeMutation({
				judgeId: judgeId,
				competitionId: competitionId,
			}).catch((error) =>
				console.error(`Failed to invite judge ${judgeId}:`, error),
			);
			console.log(judgeToInvite.email);
			await signIn("email-judge", { email: judgeToInvite.email, name: judgeToInvite.name, redirect: false });
		});

		await Promise.all(invitationPromises);

		onJudgeInvited(); // Notify parent to refresh list
		setIsDialogOpen(false); // Close the dialog
		setSelectedJudgeIds([]); // Reset selected judges
	};

	if (availableJudges === null) {
		return toast("Aucun juge dans la liste");
	}

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogTrigger asChild>
				<Button className="flex items-center shadow-md hover:scale-105 transition-transform bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white">
					<Plus className="w-4 h-4 mr-2" />
					Ajouter un juge
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-[425px]">
				<DialogHeader>
					<DialogTitle>Ajouter des juges</DialogTitle>
					<DialogDescription>
						Sélectionnez les juges à inviter à cette compétition.
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					{/* Explicitly check for undefined or null states */}
					{availableJudges === undefined ? ( // Removed null check as undefined covers it from useQuery
						<p>Chargement des juges...</p>
					) : availableJudges.length === 0 ? (
						<p className="text-center text-muted-foreground">
							Aucun juge disponible pour le moment.
						</p>
					) : (
						<ScrollArea className="h-72 w-full rounded-md border p-4">
							<div className="grid gap-3">
								{availableJudges.map(
									(
										judge: Doc<"users">, // Explicitly typed judge
									) => (
										<div
											key={judge._id}
											className="flex items-center space-x-2"
										>
											<Checkbox
												id={`judge-${judge._id}`}
												checked={selectedJudgeIds.includes(judge._id)}
												onCheckedChange={(checked) =>
													handleCheckboxChange(judge._id, checked as boolean)
												}
											/>
											<Label
												htmlFor={`judge-${judge._id}`}
												className="text-base font-normal"
											>
												{judge.name} ({judge.email})
											</Label>
										</div>
									),
								)}
							</div>
						</ScrollArea>
					)}
				</div>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline">Annuler</Button>
					</DialogClose>
					<Button
						type="submit"
						onClick={handleInviteJudges}
						disabled={selectedJudgeIds.length === 0}
					>
						Envoi des invitations
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

export default function AssignJudgesPage({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);
	const competitionId = competitions_id as Id<"competition">;

	// Query to get IDs of judges assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
	});

	// Callback to refetch assigned judges after an invitation
	const handleJudgeInvited = () => {
		// Convex's useQuery handles reactivity automatically, so a re-render
		// due to state changes in AddJudgeDialog should trigger refetches
		// here for assignedJudgeIds and assignedJudgesDetails.
		// If explicit refetching is needed in more complex scenarios,
		// you might use `query.refetch()` if `useQuery` exposed it,
		// but typically, changing dependencies (like competitionId, which isn't changing here)
		// or Convex's internal subscription model handles it.
		// For now, no explicit action needed here, as the component re-renders.
	};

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
					<h1 className="text-3xl font-bold text-gray-900">
						Gestion des juges
					</h1>
					<p className="text-gray-900 text-sm mt-1">
						Gérez les juges et leur statut en temps réel
					</p>
				</div>
				{/* Integrated AddJudgeDialog component */}
				<AddJudgeDialog
					competitionId={competitionId}
					onJudgeInvited={handleJudgeInvited}
				/>
			</div>

			{/* Grid des juges */}
			<motion.div
				initial="hidden"
				animate="visible"
				variants={{
					hidden: {},
					visible: { transition: { staggerChildren: 0.1 } },
				}}
				className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
			>
				{assignedJudges === undefined ? (
					<p>Chargement des juges assignés...</p>
				) : assignedJudges.length === 0 ? (
					<p className="col-span-full text-center text-muted-foreground">
						Aucun juge assigné à cette compétition pour le moment.
					</p>
				) : (
					assignedJudges.map((judge, index) => (
						<motion.div
							key={judge._id} // Use Convex _id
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
										<span className="text-base text-gray-900">Email :</span>
										<Badge variant="secondary" className="text-base px-4 py-2">
											{judge.email}
										</Badge>
									</div>

									<div className="flex items-center justify-between">
										<span className="text-base text-gray-900">Statut :</span>
										<div className="flex items-center space-x-3">
											{judge.active ? (
												<CheckCircle className="w-6 h-6 text-green-500" />
											) : (
												<XCircle className="w-6 h-6 text-red-500" />
											)}
											<span className="text-gray-900 text-base font-medium">
												{judge.active ? "Actif" : "Inactif"}
											</span>
										</div>
									</div>

									{/* The 'connected' status is not directly available from the database.
                                        This would require real-time presence, which is beyond the scope of this fix.
                                        Removing for now. */}

									{/* Action buttons - kept for structure, but their functionality needs implementation */}
									<div className="pt-4 border-t flex space-x-3">
										<Button
											variant="outline"
											className="flex-1 h-12 text-base rounded-xl"
										>
											Modifier
										</Button>
										<Button
											variant="outline"
											className="flex-1 h-12 text-base rounded-xl"
										>
											Contacter
										</Button>
									</div>
								</CardContent>
							</Card>
						</motion.div>
					))
				)}
			</motion.div>
		</motion.div>
	);
}
