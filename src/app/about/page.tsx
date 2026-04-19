"use client";

import { motion } from "framer-motion";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Target, Users, ShieldCheck, Zap } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";

export default function AboutPage() {
  const values = [
    {
      icon: <Zap className="h-6 w-6 text-blue-500" />,
      title: "Performance",
      description: "Des résultats calculés et diffusés instantanément pour une fluidité maximale lors des compétitions."
    },
    {
      icon: <Users className="h-6 w-6 text-purple-500" />,
      title: "Communauté",
      description: "Conçu par et pour des gymnastes, répondant aux besoins réels des clubs et des organisateurs."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-green-500" />,
      title: "Fiabilité",
      description: "Une architecture robuste garantissant l'intégrité des scores et la sécurité des données."
    },
    {
      icon: <Target className="h-6 w-6 text-amber-500" />,
      title: "Innovation",
      description: "Remplacer le papier par le numérique pour moderniser l'image de la gymnastique en Suisse."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 bg-muted/30 border-b">
          <div className="container mx-auto px-4 text-center max-w-3xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600"
            >
              L&apos;histoire de Podium
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-muted-foreground leading-relaxed"
            >
              Podium est né d&apos;une vision simple : transformer la gestion fastidieuse des scores papier en une expérience numérique moderne, rapide et accessible à tous.
            </motion.p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-6 text-primary">Notre Mission</h2>
              <div className="space-y-4 text-lg text-foreground/80">
                <p>
                  Développé en collaboration étroite avec <strong>GymVaud</strong>, Podium est bien plus qu&apos;une simple calculatrice de notes. C&apos;est une plateforme complète qui connecte les juges, les administrateurs et le public en temps réel.
                </p>
                <p>
                  Notre objectif est de libérer les bénévoles des tâches administratives lourdes pour qu&apos;ils puissent se concentrer sur ce qui compte vraiment : le sport et la performance des athlètes.
                </p>
              </div>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {values.map((value, idx) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full border-none shadow-md bg-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="mb-4 p-2 rounded-lg bg-background w-fit shadow-sm">
                        {value.icon}
                      </div>
                      <h3 className="font-bold mb-2">{value.title}</h3>
                      <p className="text-sm text-muted-foreground">{value.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
