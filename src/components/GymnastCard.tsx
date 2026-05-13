"use client";

import { Link, User } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";

import type { Id } from "convex/_generated/dataModel";

interface GymnastCardProps {
	category: string;
	club: string;
	_id: Id<"gymnast">;
	_creationTime: number;
	clubId: Id<"club">;
	lastName: string;
	firstName: string;
	birthYear: string;
	gender: string;
	categoryId: Id<"category">;
}

export default function GymnastCard({
	category,
	club,
	_id,
	_creationTime,
	clubId,
	lastName,
	firstName,
	birthYear,
	gender,
	categoryId,
}: GymnastCardProps) {
	return (
		<Card className="rounded-2xl border border-gray-200 bg-backgound text-foreground">
			<CardContent className="pt-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center space-x-4">
						<div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center shadow-inner">
							<User className="w-6 h-6 text-primary" />
						</div>
						<div>
							<h3 className="font-semibold text-foreground">{`${firstName} ${lastName}`}</h3>
							<p className="text-muted-foreground text-sm">{club}</p>
						</div>
					</div>

					<div className="flex items-center space-x-6 text-foreground">
						<div className="text-center">
							<p className="text-sm font-medium">{category}</p>
							<p className="text-sm font-medium">{birthYear}</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
