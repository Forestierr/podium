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
		<Card className="hover:shadow-2xl transition-all rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-lg text-gray-900">
			<CardContent className="pt-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center space-x-4">
						<div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center shadow-inner">
							<User className="w-6 h-6 text-purple-600" />
						</div>
						<div>
							<h3 className="font-semibold text-gray-900">{`${firstName} ${lastName}`}</h3>
							<p className="text-gray-900 text-sm">{club}</p>
						</div>
					</div>

					<div className="flex items-center space-x-6 text-gray-900">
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
