import { DemoSection } from "~/components/DemoSection";
import { FeaturesSection } from "~/components/FeaturesSection";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { HeroSection } from "~/components/HeroSection";
import { PricingSection } from "~/components/PricingSection";

export default function App() {
	return (
		<div className="min-h-screen bg-white">
			<Header />
			<main>
				<HeroSection />
				<FeaturesSection />
				<DemoSection />
			</main>
			<Footer />
		</div>
	);
}
