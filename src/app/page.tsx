import { Header } from "~/components/Header";
import { HeroSection } from "~/components/HeroSection";
import { FeaturesSection } from "~/components/FeaturesSection";
import { DemoSection } from "~/components/DemoSection";
import { PricingSection } from "~/components/PricingSection";
import { Footer } from "~/components/Footer";

export default function App() {
	return (
		<div className="min-h-screen bg-white">
			<Header />
			<main>
				<HeroSection />
				<FeaturesSection />
				<DemoSection />
				<PricingSection />
			</main>
			<Footer />
		</div>
	);
}
