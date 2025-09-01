"use client";

import usePresence from "@convex-dev/presence/react";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import { CheckCircle, Clock, Plus, User, XCircle } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import React from "react";
import { toast } from "sonner";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Checkbox } from "~/components/ui/checkbox";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import { ScrollArea } from "~/components/ui/scroll-area";

import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";

type JudgeWithStatus = Doc<"users"> & {
	connected: boolean;
};

interface AddJudgeDialogProps {
	competitionId: Id<"competition">;
}

function getEpochInLocalTime(): number {
	const now = new Date();
	const localEpochStart = new Date(
		now.getFullYear(),
		now.getMonth(),
		now.getDate(),
		now.getHours(),
		now.getMinutes(),
		now.getSeconds(),
		now.getMilliseconds(),
	);
	const offset = new Date(1970, 0, 1).getTimezoneOffset() * 60 * 1000;
	const localEpochMillis =
		now.getTime() - new Date(1970, 0, 1).getTime() + offset;
	return localEpochMillis;
}

function AddJudgeDialog({ competitionId }: AddJudgeDialogProps) {
	const [selectedJudgeIds, setSelectedJudgeIds] = useState<Id<"users">[]>([]);
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	const [currentTime, setCurrentTime] = useState(() => getEpochInLocalTime());

	useEffect(() => {
		// Update the time every 30 seconds to refresh the query
		const interval = setInterval(() => {
			setCurrentTime(getEpochInLocalTime());
		}, 30000); // 30000ms = 30 seconds
		return () => clearInterval(interval);
	}, []);

	// Query for judges already assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
		alreadyInvited: false,
		time: currentTime,
	});

	// Since this route doesn't handle for which turnus/panel the judge will be part of
	// all we need is to retrieve is the judge that are part of the competition
	const availableJudges = assignedJudges;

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

			// Modify the user to set invitedBy
			await inviteJudgeMutation({
				judgeId: judgeId,
				competitionId: competitionId,
			}).catch((error) =>
				console.error(`Failed to invite judge ${judgeId}:`, error),
			);

			// Send the email to the judge
			await signIn("email-judge", {
				email: judgeToInvite.email,
				redirect: false,
			});
		});

		await Promise.all(invitationPromises);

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
					{availableJudges === undefined ? (
						<p>Chargement des juges...</p>
					) : availableJudges.length === 0 ? (
						<p className="text-center text-muted-foreground">
							Aucun juge disponible pour le moment.
						</p>
					) : (
						<ScrollArea className="h-72 w-full rounded-md border p-4">
							<div className="grid gap-3">
								{availableJudges.map((judge: Doc<"users">) => (
									<div key={judge._id} className="flex items-center space-x-2">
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
								))}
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

function AssignJudgesView({
	competitionId,
	userId,
}: {
	competitionId: Id<"competition">;
	userId: string;
}) {
	const [currentTime, setCurrentTime] = useState(() => getEpochInLocalTime());

	useEffect(() => {
		// Update the time every 30 seconds to refresh the query
		const interval = setInterval(() => {
			setCurrentTime(getEpochInLocalTime());
		}, 30000); // 30000ms = 30 seconds
		return () => clearInterval(interval);
	}, []);

	// Query to get IDs of judges assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
		alreadyInvited: true,
		time: currentTime,
	});

	const onlineJudgesPresence = usePresence(api.presence, competitionId, userId);

	const judgesWithLiveStatus: JudgeWithStatus[] | undefined = useMemo(() => {
		if (assignedJudges === undefined) {
			return undefined;
		}

		if (onlineJudgesPresence === undefined) {
			return assignedJudges.map((judge) => ({
				...judge,
				connected: false, // Default to false if presence data isn't ready
			}));
		}

		const onlineUserIds = new Set(
			onlineJudgesPresence.filter((p) => p.online).map((p) => p.userId),
		);

		return assignedJudges.map((judge) => ({
			...judge,
			connected: onlineUserIds.has(judge._id), // Add the live status
		}));
	}, [assignedJudges, onlineJudgesPresence]);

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
				<AddJudgeDialog competitionId={competitionId} />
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
				{judgesWithLiveStatus === undefined ? (
					<p>Chargement des juges assignés...</p>
				) : judgesWithLiveStatus.length === 0 ? (
					<p className="col-span-full text-center text-muted-foreground">
						Aucun juge assigné à cette compétition pour le moment.
					</p>
				) : (
					judgesWithLiveStatus.map((judge, index) => (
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

									<div className="flex items-center justify-between">
										<span className="text-base text-gray-900">Connexion :</span>
										<Badge
											className={`text-base px-4 py-2 ${judge.connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
										>
											{judge.connected ? "En ligne" : "Hors ligne"}
										</Badge>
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

export default function AssignJudgesPage({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);
	const competitionId = competitions_id as Id<"competition">;
	const { data: session, status } = useSession();

	if (status === "loading") {
		return <p>Chargement de la session...</p>; // Or a loading spinner component
	}

	if (status === "unauthenticated" || !session?.user?.id) {
		return <p>Accès refusé. Veuillez vous connecter.</p>;
	}

	return (
		<AssignJudgesView competitionId={competitionId} userId={session.user.id} />
	);
}

export default function AssignJudgesPage({
	params,
}: { params: Promise<{ competitions_id: string }> }) {
	const { competitions_id } = React.use(params);
	const competitionId = competitions_id as Id<"competition">;
	const { data: session, status } = useSession();

	if (status === "loading") {
		return <p>Chargement de la session...</p>; // Or a loading spinner component
	}

	if (status === "unauthenticated" || !session?.user?.id) {
		return <p>Accès refusé. Veuillez vous connecter.</p>;
	}

	return (
		<AssignJudgesView competitionId={competitionId} userId={session.user.id} />
	);
}
