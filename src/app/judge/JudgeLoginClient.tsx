"use client";

import { api } from "convex/_generated/api";
import { useConvex, useMutation } from "convex/react";
import { motion } from "framer-motion";
import { ArrowRight, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export default function JudgeLoginClient() {
	const [code, setCode] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [fingerprint, setFingerprint] = useState("");
	const convex = useConvex();

	// Simple client fingerprint to track attempts even if code changes
	useEffect(() => {
		let fp = localStorage.getItem("judge_fp");
		if (!fp) {
			fp = Math.random().toString(36).substring(2) + Date.now().toString(36);
			localStorage.setItem("judge_fp", fp);
		}
		setFingerprint(fp);
	}, []);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const normalizedCode = code.trim().toUpperCase();
		if (!normalizedCode) return;

		setIsLoading(true);
		try {
			// 1. Fetch access info to know where to redirect
			// This can stay as a query since it doesn't leak much and we still rate limit the actual login
			const accessInfo = await convex.query(api.judge.getJudgeAccessInfo, {
				accessCode: normalizedCode,
			});

			// 2. Attempt login and redirect
			// The rate limit check and increment is now handled INSIDE the authorize call via verifyJudgeCode mutation
			const redirectTo = accessInfo?.competitionId
				? `/judge/competition/${accessInfo.competitionId}`
				: "/competition";

			const result = await signIn("judge-code", {
				code: normalizedCode,
				fingerprint: fingerprint,
				redirect: false,
			});

			if (result?.error) {
				toast.error(
					result.error === "CredentialsSignin"
						? "Code d'accès invalide ou trop de tentatives."
						: result.error,
				);
			} else {
				toast.success("Connexion réussie !");
				// Manually redirect on success
				window.location.href = redirectTo;
			}
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Une erreur est survenue.";
			toast.error(message);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="w-full max-w-md"
			>
				<div className="flex justify-center mb-8">
					<div className="p-4 rounded-2xl bg-primary text-primary-foreground shadow-xl">
						<KeyRound size={40} />
					</div>
				</div>

				<Card className="border-none shadow-2xl">
					<CardHeader className="text-center">
						<CardTitle className="text-2xl font-bold">Espace Juge</CardTitle>
						<CardDescription>
							Veuillez saisir votre code d'accès personnel pour accéder aux
							feuilles de notation.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="code">Code d'accès</Label>
								<div className="relative">
									<Input
										id="code"
										placeholder="EX: ABCD-123"
										className="text-center text-2xl font-mono tracking-widest uppercase h-14"
										value={code}
										onChange={(e) => setCode(e.target.value)}
										disabled={isLoading}
										autoFocus
									/>
								</div>
							</div>
							<Button
								type="submit"
								className="w-full h-12 text-lg font-bold"
								disabled={isLoading || !code.trim()}
							>
								{isLoading ? (
									<Loader2 className="mr-2 h-5 w-5 animate-spin" />
								) : (
									<>
										Se connecter <ArrowRight className="ml-2 h-5 w-5" />
									</>
								)}
							</Button>
						</form>
					</CardContent>
					<CardFooter className="flex flex-col space-y-2">
						<div className="flex items-center text-xs text-muted-foreground bg-muted p-3 rounded-lg w-full">
							<ShieldAlert className="h-4 w-4 mr-2 shrink-0" />
							<p>
								Par mesure de sécurité, le nombre de tentatives est limité. Si
								vous avez perdu votre code, contactez l'organisateur.
							</p>
						</div>
						<Button variant="link" className="text-xs" asChild>
							<a href="/">Retour à l'accueil</a>
						</Button>
					</CardFooter>
				</Card>
			</motion.div>
		</div>
	);
}
