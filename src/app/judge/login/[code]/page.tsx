"use client";

import { signIn } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Loader2 } from "lucide-react";

import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";

export default function JudgeLoginPage() {
	const params = useParams();
	const router = useRouter();
	const code = params.code as string;
	const [error, setError] = useState<string | null>(null);
	const hasAttempted = useRef(false);

	const accessInfo = useQuery(api.judge.getJudgeAccessInfo, {
		accessCode: code,
	});

	useEffect(() => {
		if (code && accessInfo && !hasAttempted.current) {
			hasAttempted.current = true;
			signIn("judge-code", {
				code,
				redirect: false,
			}).then((result) => {
				if (result?.error) {
					setError("Code invalide ou expiré.");
				} else {
					if (accessInfo.competitionId) {
						router.push(`/judge/competition/${accessInfo.competitionId}`);
					} else {
						router.push("/");
					}
				}
			});
		} else if (code && accessInfo === null && !hasAttempted.current) {
			setError("Code invalide ou expiré.");
		}
	}, [code, accessInfo, router]);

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
