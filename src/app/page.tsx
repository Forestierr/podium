"use client";
import Link from "next/link";
import { DemoSection } from "~/components/DemoSection";
import { FAQSection } from "~/components/FAQSection";
import { FeaturesSection } from "~/components/FeaturesSection";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { HeroSection } from "~/components/HeroSection";
import { PricingSection } from "~/components/PricingSection";

export default function App() {
	const scrollToSection = (id: string) => {
		const el = document.getElementById(id);
		if (el) {
			el.scrollIntoView({ behavior: "smooth" });
		}
	};

	const sectionNamesMap: { [key: string]: string } = {
		features: "Fonctionnalités",
		price: "Prix",
		faq: "FAQ",
		contact: "Contact",
	};

	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: "Podium",
		operatingSystem: "All",
		applicationCategory: "SportsApplication",
		description:
			"La solution moderne pour la notation en temps réel des compétitions de gymnastique.",
		offers: {
			"@type": "Offer",
			price: "0",
			priceCurrency: "CHF",
		},
	};

	const faqJsonLd = {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: [
			{
				"@type": "Question",
				name: "Comment Podium assure-t-il la conformité aux règlements FSG & GymVaud ?",
				acceptedAnswer: {
					"@type": "Answer",
					text: "Podium est conçu pour suivre scrupuleusement les codes de pointage FSG et les spécificités GymVaud. Nos algorithmes de calcul sont régulièrement mis à jour pour rester conformes aux évolutions réglementaires de la gymnastique suisse.",
				},
			},
			{
				"@type": "Question",
				name: "L'application fonctionne-t-elle hors ligne ?",
				acceptedAnswer: {
					"@type": "Answer",
					text: "Oui, Podium fonctionne entièrement hors ligne pendant les compétitions. Les données sont synchronisées automatiquement dès que la connexion internet est rétablie, garantissant ainsi aucune interruption pendant les événements.",
				},
			},
			{
				"@type": "Question",
				name: "Combien de juges peuvent utiliser l'application simultanément ?",
				acceptedAnswer: {
					"@type": "Answer",
					text: "Il n'y a pas de limite au nombre de juges pouvant utiliser Podium simultanément. Notre architecture est conçue pour supporter des compétitions de toute taille.",
				},
			},
		],
	};

	return (
		<div className="min-h-screen">
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD standard implementation
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
				}}
			/>
			<script
				type="application/ld+json"
				// biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD standard implementation
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
				}}
			/>
			<Header>
				{["features", "price", "faq", "contact"].map((sec) => (
					<button
						type="button"
						key={sec}
						onClick={() => scrollToSection(sec)}
						className="text-foreground hover:text-primary dark:text-foreground dark:hover:text-primary transition-colors font-medium text-sm"
					>
						{sectionNamesMap[sec]}
					</button>
				))}
				<Link
					href="/about"
					className="text-foreground hover:text-primary self-center dark:text-foreground dark:hover:text-primary transition-colors font-medium text-sm"
				>
					À propos
				</Link>
			</Header>
			<main>
				<HeroSection />
				<FeaturesSection />
				<DemoSection />
				<PricingSection />
				<FAQSection />
			</main>
			<Footer />
		</div>
	);
}
