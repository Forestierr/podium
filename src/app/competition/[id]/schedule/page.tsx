"use client";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { useQuery } from "convex/react";
import React, { useState } from "react";

interface ScheduleGymnast extends Doc<"gymnast"> {
	category?: string;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
	const { id } = React.use(params);
	const schedule = useQuery(api.schedule.schedule, {
		competitionId: id as Id<"competition">,
	});

	if (schedule === undefined) {
		return (
			<div className="p-6 text-foreground dark:text-foreground">
				Chargement...
			</div>
		);
	}

	if (schedule === null || schedule.length === 0) {
		return <div className="p-6 text-destructive">Aucun planning trouvé.</div>;
	}

	return (
		<div className="p-6">
			<h1 className="text-3xl font-bold text-center mb-6">
				{schedule[0]?.competition?.name || "Planning de la compétition"}
			</h1>
			<hr />
			<h2 className="text-xl font-semibold text-center m-4">
				{schedule[0]?.competition?.location || "Emplacement inconnu"} <br />
				{schedule[0]?.competition?.startDate
					? new Date(schedule[0].competition.startDate).toLocaleDateString(
							"fr-CH",
							{
								day: "numeric",
								month: "long",
								year: "numeric",
							},
						)
					: "Date inconnue"}{" "}
				au{" "}
				{schedule[0]?.competition?.endDate
					? new Date(schedule[0].competition.endDate).toLocaleDateString(
							"fr-CH",
							{
								day: "numeric",
								month: "long",
								year: "numeric",
							},
						)
					: "Date inconnue"}
			</h2>
			<hr />

			{schedule.map(
				(turnus: {
					_id: Id<"turnus">;
					date: string;
					startTime: number;
					groups: any[];
					gymnasts: ScheduleGymnast[];
					societies: Doc<"club">[];
				}) => (
					<div key={turnus._id} className="mb-10">
						<h2 className="text-xl font-semibold mb-4">
							Tournus –{" "}
							{new Date(turnus.date).toLocaleDateString("fr-CH", {
								weekday: "long",
								day: "numeric",
								month: "long",
								year: "numeric",
							})}
						</h2>

						<div className="overflow-x-auto rounded-lg border-gray-300 shadow-md">
							<table className="min-w-full border text-sm">
								<thead className="text-2xl font-bold text-primary dark:text-primary bg-background dark:bg-background">
									<tr>
										<th className="px-3 py-2 border">Heure</th>
										<th className="px-3 py-2 border">Engin</th>
										<th className="px-3 py-2 border">Gymnastes</th>
										<th className="px-3 py-2 border">Catégorie</th>
										<th className="px-3 py-2 border">Société</th>
									</tr>
								</thead>
								<tbody>
									{turnus.groups.map(
										(group: {
											_id: Id<"group">;
											gymnastsId: string[];
											apparatusCurrent: string;
										}) => {
											const gymnasts = group.gymnastsId
												.map((id: string) =>
													turnus.gymnasts.find(
														(g: ScheduleGymnast) => g._id === id,
													),
												)
												.filter(
													(
														g: ScheduleGymnast | undefined,
													): g is ScheduleGymnast => g !== undefined,
												);
											return (
												<tr key={group._id} className="odd:bg-muted">
													<td className="px-3 py-2 border text-center">
														{new Date(turnus.startTime).toLocaleTimeString(
															"fr-CH",
															{
																hour: "2-digit",
																minute: "2-digit",
															},
														)}
													</td>
													<td className="px-3 py-2 border text-center">
														{group.apparatusCurrent}
													</td>
													<td className="px-3 py-2 border">
														<ul>
															{gymnasts.map((g: ScheduleGymnast) => (
																<li key={g._id}>
																	{g.firstName} {g.lastName} ({g.birthYear})
																</li>
															))}
														</ul>
													</td>
													<td className="px-3 py-2 border">
														<ul>
															{gymnasts.map((g: ScheduleGymnast) => (
																// @ts-ignore - category is added in the query
																<li key={g._id}>{g.category || "?"}</li>
															))}
														</ul>
													</td>
													<td className="px-3 py-2 border">
														<ul>
															{gymnasts.map((g: ScheduleGymnast) => {
																const club = turnus.societies.find(
																	(s: Doc<"club">) => s._id === g.clubId,
																);
																return (
																	<li key={g._id}>{club ? club.name : "?"}</li>
																);
															})}
														</ul>
													</td>
												</tr>
											);
										},
									)}
								</tbody>
							</table>
						</div>
					</div>
				),
			)}
		</div>
	);
}
