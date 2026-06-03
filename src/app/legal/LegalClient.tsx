"use client";

import { motion } from "framer-motion";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

export default function LegalClient() {
	return (
		<div className="min-h-screen flex flex-col bg-background">
			<Header />
			<main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					<h1 className="text-4xl font-bold mb-8 text-primary">
						Mentions Légales
					</h1>

					<div className="space-y-8 text-foreground/80 leading-relaxed">
						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								1. Édition du site
							</h2>
							<p>
								Le présent site, accessible à l&apos;adresse
								podium.rob1forest.com (ci-après « le Site »), est édité par :
								<br />
								<br />
								<strong>Robin Forestier</strong>
								<br />
								Email : livresenclasse@gmail.com
								<br />
								VD, Suisse
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								2. Hébergement
							</h2>
							<p>
								Les données du Site sont hébergées par la plateforme Convex
								(Convex, Inc.), dont le siège social est situé à San Francisco,
								USA. Les données sont stockées sur des serveurs sécurisés. Les
								données peuvent être traitées et stockées sur des
								infrastructures situées en dehors de la Suisse, notamment aux
								États-Unis, conformément aux garanties mises en place par le
								prestataire d'hébergement.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								3. Propriété intellectuelle
							</h2>
							<p>
								L&apos;ensemble des contenus présents sur le Site (textes,
								images, graphismes, logo, icônes) est la propriété exclusive du
								Site ou de ses partenaires. Toute reproduction, distribution,
								adaptation ou modification de ces éléments sans autorisation
								écrite préalable est strictement interdite.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								4. Responsabilité
							</h2>
							<p>
								Le Site s&apos;efforce d&apos;assurer l&apos;exactitude des
								informations diffusées sur le Site. Malgré tout le soin apporté
								à leur publication, les informations diffusées sur le Site
								peuvent contenir des erreurs ou inexactitudes. L'éditeur ne
								garantit pas l'exhaustivité ou l'actualité permanente des
								informations publiées.
							</p>
						</section>
					</div>
				</motion.div>
			</main>
			<Footer />
		</div>
	);
}
