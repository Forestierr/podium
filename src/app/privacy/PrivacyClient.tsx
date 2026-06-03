"use client";

import { motion } from "framer-motion";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

export default function PrivacyClient() {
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
						Politique de Confidentialité
					</h1>

					<div className="space-y-8 text-foreground/80 leading-relaxed">
						<p>
							Conformément à la Loi fédérale sur la protection des données
							(nLPD) en Suisse, cette page décrit comment nous gérons les
							données personnelles collectées sur le Site.
							<br />
							<br />
							Responsable du traitement : Robin Forestier
							<br />
							Contact : livresenclasse@gmail.com
						</p>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								1. Collecte des données
							</h2>
							<p>
								Les données sont collectées afin d'organiser les compétitions
								sportives, gérer les inscriptions, établir les ordres de
								passage, calculer les résultats et assurer l'archivage sportif.
							</p>
							<ul className="list-disc ml-6 mt-2 space-y-1">
								<li>
									<strong>Athlètes :</strong> Nom, prénom, année de naissance,
									genre, club et catégorie.
								</li>
								<li>
									<strong>Utilisateurs Admin/Juges :</strong> adresse email,
									identifiant et informations techniques nécessaires à
									l'authentification et à la sécurisation des accès au Site.
								</li>
							</ul>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								2. Utilisation des données
							</h2>
							<p>
								Les données des gymnastes sont utilisées pour établir les ordres
								de passage et calculer les résultats sportifs. Les emails des
								administrateurs servent uniquement à la gestion technique et
								sécurisée des accès au Site. Les données des athlètes mineurs
								sont traitées uniquement dans le cadre de l'organisation
								sportive des compétitions et conformément aux informations
								transmises par les clubs ou organisateurs responsables.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								3. Conservation et sécurité
							</h2>
							<p>
								Les résultats sportifs peuvent être conservés durablement à des
								fins d'archives historiques et sportives. Les données techniques
								liées aux comptes administrateurs sont supprimées lorsqu'elles
								ne sont plus nécessaires. Nous mettons en œuvre des mesures de
								sécurité techniques (chiffrement, accès restreints) pour
								protéger vos données contre tout accès non autorisé. Les accès
								administrateurs et juges sont protégés par un système
								d'authentification sécurisé afin de garantir la confidentialité
								et l'intégrité des données traitées sur le Site.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								4. Transmission à des tiers
							</h2>
							<p>
								Aucune donnée personnelle n&apos;est vendue ou transmise à des
								tiers à des fins commerciales. Les résultats sportifs publiés
								peuvent inclure notamment le nom, le club, la catégorie et les
								notes obtenues par les athlètes, dans le cadre normal de
								l'organisation et de la communication des compétitions. Certains
								prestataires techniques peuvent être situés en dehors de la
								Suisse, notamment aux États-Unis. Lorsque des données sont
								transférées à l'étranger, nous veillons à ce que des garanties
								appropriées soient mises en place conformément à la législation
								applicable.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								5. Cookies
							</h2>
							<p>
								Le Site utilise des cookies techniques strictement nécessaires à
								son fonctionnement, notamment pour la gestion des sessions de
								connexion des administrateurs et des juges. Ces cookies ne sont
								pas utilisés à des fins publicitaires et ne permettent pas de
								suivre la navigation des utilisateurs sur d'autres sites.
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold mb-3 text-foreground">
								6. Vos droits
							</h2>
							<p>
								Conformément à la législation applicable, vous pouvez demander
								l'accès à vos données personnelles, leur rectification ou leur
								suppression lorsque cela est compatible avec les obligations
								légales et les besoins d'archivage sportif. Toute demande peut
								être adressée à livresenclasse@gmail.com.
							</p>
						</section>
					</div>
				</motion.div>
			</main>
			<Footer />
		</div>
	);
}
