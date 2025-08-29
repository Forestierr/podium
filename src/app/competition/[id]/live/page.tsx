import { useQuery } from "convex/react";
import { Trophy, Medal, Star, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import CountUp from "react-countup";

import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function LivePage({
	params,
}: {
	params: { id: string };
}) {
	const competition = useQuery(api.competitions.getCompetition, {
		competitionId: params.id as Id<"competition">,
	});

	const results = useQuery(api.results.liveResults, {
		competitionId: params.id as Id<"competition">,
		numberOfResults: 20,
	});

	// Loading state (while query is fetching)
	if (competition === undefined || results === undefined) {
		return <RefreshCw className="w-4 h-4 animate-spin" />;
	}

	if (competition === null) {
		// Query finished but nothing found → 404
		notFound();
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">
						Résultats en temps réel
					</h1>
					<p className="text-muted-foreground">
						{competition?.name} - {competition?.location}
					</p>
				</div>
			</div>
			{/* Live Updates */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center space-x-2">
						<div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
						<span>Derniers résultats</span>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-3">
						{results.map((result, index) => (
							<motion.div
								// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
								key={index}
								initial={{ opacity: 0, y: 15 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: index * 0.1 }}
								className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
							>
								<div>
									<p className="font-medium">
										{result.gymnast?.firstName} {result.gymnast?.lastName}
									</p>
									<p className="text-sm text-muted-foreground">
										{result.apparatus}
									</p>
								</div>
								<div className="flex items-center space-x-3">
									<div className="text-right">
										<p className="font-bold text-lg">
											<CountUp
												end={result.score1}
												duration={0.5}
												decimals={1}
											/>
										</p>
										<p className="text-lg">
											<CountUp
												end={result.score2}
												duration={0.5}
												decimals={1}
											/>
										</p>
									</div>
								</div>
							</motion.div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
