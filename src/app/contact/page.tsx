"use client";

import { motion } from "framer-motion";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";

export default function ContactPage() {
  const contactInfo = [
    {
      icon: <Mail className="h-5 w-5 text-primary" />,
      label: "Email",
      value: "livresenclasse@gmail.com",
      link: "mailto:livresenclasse@gmail.com"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-extrabold mb-4 text-primary">Contact</h1>
          <p className="text-xl text-muted-foreground">
            Une question sur Podium ou sur l&apos;organisation d&apos;une compétition ?
          </p>
        </motion.div>

        <div className="grid md:grid-cols-1 gap-6 mb-12">
          {contactInfo.map((info, idx) => (
            <motion.div
              key={info.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <a href={info.link} target="_blank" rel="noopener noreferrer">
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className="mb-4 p-3 rounded-full bg-primary/10">
                      {info.icon}
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      {info.label}
                    </h3>
                    <p className="font-medium text-foreground">{info.value}</p>
                  </CardContent>
                </Card>
              </a>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-muted/50 rounded-2xl p-8 text-center border-2 border-dashed"
        >
          <div className="flex justify-center mb-4">
            <MessageCircle className="h-12 w-12 text-muted-foreground opacity-30" />
          </div>
          <h2 className="text-xl font-bold mb-2">Formulaire indisponible</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Le formulaire de contact direct est actuellement en cours de maintenance. Veuillez utiliser les coordonnées ci-dessus pour nous joindre.
          </p>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
