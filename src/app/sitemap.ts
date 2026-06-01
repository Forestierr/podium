import { api } from "convex/_generated/api";
import { ConvexHttpClient } from "convex/browser";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const baseUrl =
		process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.rob1forest.com";
	const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

	const staticRoutes: MetadataRoute.Sitemap = [
		{
			url: baseUrl,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 1,
		},
		{
			url: `${baseUrl}/competition`,
			lastModified: new Date(),
			changeFrequency: "daily",
			priority: 0.8,
		},
		{
			url: `${baseUrl}/legal`,
			lastModified: new Date(),
			changeFrequency: "yearly",
			priority: 0.3,
		},
		{
			url: `${baseUrl}/privacy`,
			lastModified: new Date(),
			changeFrequency: "yearly",
			priority: 0.3,
		},
	];

	// Dynamic routes (Competitions and Athletes)
	let dynamicRoutes: MetadataRoute.Sitemap = [];

	if (convexUrl) {
		try {
			const client = new ConvexHttpClient(convexUrl);

			// Fetch competitions
			const competitions = await client.query(
				api.competitions.listCompetitions,
			);
			const competitionRoutes: MetadataRoute.Sitemap = competitions.map(
				(comp) => ({
					url: `${baseUrl}/competition/${comp._id}`,
					lastModified: new Date(comp._creationTime),
					changeFrequency: "weekly",
					priority: 0.6,
				}),
			);

			dynamicRoutes = [...competitionRoutes];
		} catch (error) {
			console.error("Error generating dynamic sitemap routes:", error);
		}
	}

	return [...staticRoutes, ...dynamicRoutes];
}
