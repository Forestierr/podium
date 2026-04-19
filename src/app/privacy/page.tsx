"use client";

import { motion } from "framer-motion";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-8 text-primary">Politique de Confidentialité</h1>
          
          <div className="space-y-8 text-foreground/80 leading-relaxed">
            <p>
              Conformément à la Loi fédérale sur la protection des données (nLPD) en Suisse, cette page décrit comment nous gérons les données personnelles collectées sur le Site.
            </p>

            <section>
              <h2 className="text-xl font-semibold mb-3 text-foreground">1. Collecte des données</h2>
              <p>
                Nous collectons les données nécessaires au bon déroulement des compétitions de gymnastique :
              </p>
              <ul className="list-disc ml-6 mt-2 space-y-1">
                <li><strong>Athlètes :</strong> Nom, prénom, année de naissance, genre, club et catégorie.</li>
                <li><strong>Utilisateurs Admin/Juges :</strong> Email et informations de connexion.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 text-foreground">2. Utilisation des données</h2>
              <p>
                Les données des gymnastes sont utilisées pour établir les ordres de passage et calculer les résultats sportifs. Les emails des administrateurs servent uniquement à la gestion technique et sécurisée des accès au Site.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 text-foreground">3. Conservation et sécurité</h2>
              <p>
                Les données sont conservées aussi longtemps que nécessaire pour l&apos;archivage des résultats sportifs. Nous mettons en œuvre des mesures de sécurité techniques (chiffrement, accès restreints) pour protéger vos données contre tout accès non autorisé.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 text-foreground">4. Transmission à des tiers</h2>
              <p>
                Aucune donnée personnelle n&apos;est vendue ou transmise à des tiers à des fins commerciales. Les résultats (nom, club, notes) sont publics par nature lors d&apos;une compétition sportive.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 text-foreground">5. Vos droits</h2>
              <p>
                Vous disposez d&apos;un droit d&apos;accès, de rectification ou de suppression de vos données personnelles. Pour toute demande, veuillez contacter l&apos;organisateur de la compétition.
              </p>
            </section>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
