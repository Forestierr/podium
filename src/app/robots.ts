import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	const baseUrl =
		process.env.NEXT_PUBLIC_PODIUM_SITE_URL || "https://podium.rob1forest.com";

	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: ["/admin/", "/api/", "/judge/", "/_next/"],
		},
		sitemap: `${baseUrl}/sitemap.xml`,
	};
}
