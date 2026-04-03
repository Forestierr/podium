"use client";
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

	return (
		<div className="min-h-screen">
			<Header>
				{["features", "price", "faq", "contact"].map((sec) => (
					<button
						type="button"
						key={sec}
						onClick={() => scrollToSection(sec)}
						className="text-foreground hover:text-primary dark:text-foreground dark:hover:text-primary transition-colors font-medium"
					>
						{sectionNamesMap[sec]}
					</button>
				))}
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
