"use client";

import usePresence from "@convex-dev/presence/react";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
	Check,
	CheckCircle,
	Clock,
	Copy,
	Link as LinkIcon,
	Plus,
	QrCode,
	User,
	XCircle,
} from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useState } from "react";
import React from "react";
import { toast } from "sonner";
import { env } from "~/env";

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
	apparatus?: string;
};

interface AddJudgeDialogProps {
	competitionId: Id<"competition">;
}

function AddJudgeDialog({ competitionId }: AddJudgeDialogProps) {
	const [selectedJudgeIds, setSelectedJudgeIds] = useState<Id<"users">[]>([]);
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	// Query for judges already assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
		alreadyInvited: false,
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
		const invitationPromises = selectedJudgeIds.map(async (judgeId) => {
			// Find the full judge object from the availableJudges list
			const judgeToInvite = (
				availableJudges as Doc<"users">[] | undefined
			)?.find((judge: Doc<"users">) => judge._id === judgeId);

			if (!judgeToInvite) {
				return;
			}

			// Modify the user to set invitedBy and set expiresAt based on competition end date
			await inviteJudgeMutation({
				judgeId: judgeId,
				competitionId: competitionId,
			}).catch((error) =>
				console.error(`Failed to invite judge ${judgeId}:`, error),
			);
		});

		await Promise.all(invitationPromises);

		setIsDialogOpen(false); // Close the dialog
		setSelectedJudgeIds([]); // Reset selected judges
		toast.success("Juges ajoutés à la compétition.");
	};

	if (availableJudges === null) {
		return toast("Aucun juge dans la liste");
	}

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogTrigger asChild>
				<Button className="flex items-center shadow-md">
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

function ConnectionLinkDialog({
	judgeId,
	judgeEmail,
	judgeName,
	initialAccessCode,
	competitionId,
}: {
	judgeId: Id<"users">;
	judgeEmail: string;
	judgeName: string;
	initialAccessCode?: string;
	competitionId: Id<"competition">;
}) {
	const generateAccessCode = useMutation(api.judge.generateJudgeAccessCode);
	const [copied, setCopied] = useState(false);
	const [accessCode, setAccessCode] = useState(initialAccessCode);

	const handleGenerateCode = async () => {
		try {
			const code = await generateAccessCode({ judgeId, competitionId });
			setAccessCode(code);
			toast.success("Code d'accès généré.");
		} catch (error) {
			toast.error("Erreur lors de la génération du code.");
		}
	};

	const connectionUrl = useMemo(() => {
		if (!accessCode) return "";
		const baseUrl = env.NEXT_PUBLIC_PODIUM_SITE_URL || window.location.origin;
		return `${baseUrl}/judge/login/${accessCode}`;
	}, [accessCode]);

	const copyToClipboard = () => {
		navigator.clipboard.writeText(connectionUrl);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
		toast.success("Lien copié dans le presse-papier");
	};

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant="outline" size="sm" className="w-full">
					<QrCode className="w-4 h-4 mr-2" />
					Lien / QR Code
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Lien de connexion pour {judgeName}</DialogTitle>
					<DialogDescription>
						Utilisez ce lien ou scannez le QR code pour connecter le juge sans
						email.
					</DialogDescription>
				</DialogHeader>
				<div className="flex flex-col items-center space-y-4 py-4">
					{accessCode ? (
						<>
							<div className="bg-white p-4 rounded-lg shadow-inner border">
								<QRCodeSVG value={connectionUrl} size={200} />
							</div>
							<div className="text-center py-2">
								<p className="text-sm text-muted-foreground mb-1">
									Code d'accès :
								</p>
								<p className="text-2xl font-mono font-bold tracking-widest text-primary">
									{accessCode}
								</p>
							</div>
							<div className="flex w-full items-center space-x-2">
								<div className="grid flex-1 gap-2">
									<Label htmlFor="link" className="sr-only">
										Lien
									</Label>
									<Input
										id="link"
										value={connectionUrl}
										readOnly
										className="h-9"
									/>
								</div>
								<Button size="sm" className="px-3" onClick={copyToClipboard}>
									<span className="sr-only">Copier</span>
									{copied ? (
										<Check className="h-4 w-4" />
									) : (
										<Copy className="h-4 w-4" />
									)}
								</Button>
							</div>
							<Button
								variant="ghost"
								size="sm"
								onClick={handleGenerateCode}
								className="text-xs"
							>
								Régénérer un nouveau code
							</Button>
						</>
					) : (
						<div className="flex flex-col items-center justify-center py-8 text-center">
							<Clock className="h-12 w-12 text-muted-foreground mb-4" />
							<p className="text-muted-foreground mb-4">
								Aucun code d'accès n'a encore été généré pour ce juge.
							</p>
							<Button onClick={handleGenerateCode}>
								Générer un lien d'accès
							</Button>
						</div>
					)}
				</div>
				<DialogFooter className="sm:justify-start">
					<DialogClose asChild>
						<Button type="button" variant="secondary">
							Fermer
						</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

import { Input } from "~/components/ui/input";

function AssignJudgesView({
	competitionId,
	userId,
}: {
	competitionId: Id<"competition">;
	userId: string;
}) {
	// Query to get IDs of judges assigned to this competition
	const assignedJudges = useQuery(api.judge.getAssignedJudgesForCompetition, {
		competitionId: competitionId,
		alreadyInvited: true,
	});

	const onlineJudgesPresence = usePresence(api.presence, competitionId, userId);

	const judgesWithLiveStatus: JudgeWithStatus[] | undefined = useMemo(() => {
		if (assignedJudges === undefined) {
			return undefined;
		}

		if (onlineJudgesPresence === undefined) {
			return assignedJudges.map((judge: Doc<"users">) => ({
				...judge,
				connected: false, // Default to false if presence data isn't ready
			}));
		}

		const onlineUserIds = new Set(
			onlineJudgesPresence.filter((p) => p.online).map((p) => p.userId),
		);

		return assignedJudges.map((judge: Doc<"users">) => ({
			...judge,
			connected: onlineUserIds.has(judge._id), // Add the live status
		}));
	}, [assignedJudges, onlineJudgesPresence]);

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.8 }}
			className="relative min-h-screen text-foreground dark:text-foreground px-4 py-6 overflow-hidden"
		>
			{/* Header */}
			<div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
				<div>
					<h1 className="text-2xl font-bold text-foreground dark:text-foreground">
						Gestion des juges
					</h1>
					<p className="text-muted-foreground dark:text-muted-foreground text-sm mt-1">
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
				className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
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
							<Card className="border border-gray-200 shadow-sm">
								<CardHeader className="relative p-4">
									{judge.apparatus && (
										<div className="absolute top-3 right-3">
											<Badge
												variant="outline"
												className="text-[10px] font-semibold border-blue-200"
											>
												{judge.apparatus}
											</Badge>
										</div>
									)}
									<CardTitle className="flex items-center space-x-3 text-lg">
										<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
											<User className="w-5 h-5 text-blue-500" />
										</div>
										<span className="truncate">{judge.name}</span>
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3 p-4 pt-0">
									<div className="flex items-center justify-between text-sm">
										<span className="text-muted-foreground">Email :</span>
										<Badge
											variant="secondary"
											className="text-[10px] px-2 py-0.5 max-w-[120px] truncate"
										>
											{judge.email}
										</Badge>
									</div>

									<div className="flex items-center justify-between text-sm">
										<span className="text-muted-foreground">Statut :</span>
										<div className="flex items-center space-x-2">
											{judge.active ? (
												<CheckCircle className="w-4 h-4 text-green-500" />
											) : (
												<XCircle className="w-4 h-4 text-red-500" />
											)}
											<span className="text-foreground dark:text-foreground text-xs font-medium">
												{judge.active ? "Actif" : "Inactif"}
											</span>
										</div>
									</div>

									<div className="flex items-center justify-between text-sm">
										<span className="text-muted-foreground">Connexion :</span>
										<Badge
											className={`text-[10px] px-2 py-0.5 ${judge.connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
										>
											{judge.connected ? "En ligne" : "Hors ligne"}
										</Badge>
									</div>

									<div className="pt-1">
										<ConnectionLinkDialog
											judgeId={judge._id}
											judgeEmail={judge.email}
											judgeName={judge.name ?? "Juge"}
											initialAccessCode={judge.accessCode}
											competitionId={competitionId}
										/>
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
