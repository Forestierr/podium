"use client";

import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { api } from "convex/_generated/api";
import { useConvex, useMutation, useQuery } from "convex/react";

export default function JudgeLoginPage() {
	const params = useParams();
	const router = useRouter();
	const code = params.code as string;
	const [error, setError] = useState<string | null>(null);
	const hasAttempted = useRef(false);
	const convex = useConvex();
	const incrementRateLimit = useMutation(api.judge.incrementRateLimit);
	const resetRateLimit = useMutation(api.judge.resetRateLimit);

	const accessInfo = useQuery(api.judge.getJudgeAccessInfo, {
		accessCode: code,
	});

	useEffect(() => {
		const attemptLogin = async () => {
			if (code && accessInfo && !hasAttempted.current) {
				hasAttempted.current = true;

				try {
					// 1. Get or create fingerprint
					let fp = localStorage.getItem("judge_fp");
					if (!fp) {
						fp =
							Math.random().toString(36).substring(2) + Date.now().toString(36);
						localStorage.setItem("judge_fp", fp);
					}

					// 2. Check rate limit (Query)
					await convex.query(api.judge.checkRateLimit, { key: fp });

					// 3. SignIn
					const result = await signIn("judge-code", {
						code,
						redirect: false,
					});

					if (result?.error) {
						await incrementRateLimit({ key: fp });
						setError("Code invalide ou expiré.");
					} else {
						await resetRateLimit({ key: fp });
						if (accessInfo.competitionId) {
							router.push(`/judge/competition/${accessInfo.competitionId}`);
						} else {
							router.push("/");
						}
					}
				} catch (e) {
					const message =
						e instanceof Error
							? e.message
							: "Trop de tentatives. Veuillez patienter.";
					setError(message);
				}
			} else if (code && accessInfo === null && !hasAttempted.current) {
				setError("Code invalide ou expiré.");
			}
		};

		attemptLogin();
	}, [code, accessInfo, router, incrementRateLimit, resetRateLimit, convex]);

	return (
		<div className="flex h-screen w-screen flex-col items-center justify-center space-y-4">
			{error ? (
				<div className="text-destructive font-semibold text-xl">{error}</div>
			) : (
				<>
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
					<div className="text-xl font-medium text-muted-foreground animate-pulse">
						Connexion en cours...
					</div>
				</>
			)}
		</div>
	);
}
