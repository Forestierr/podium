import "./globals.css";
import { Inter } from "next/font/google";
import React from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Gymnastics Manager",
  description: "Système de gestion des compétitions de gymnastique",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-white min-h-screen text-gray-900`}>
        {/* Header global minimaliste */}
        <header className="bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-md p-6 flex justify-between items-center rounded-b-xl">
          <h1 className="text-2xl font-bold">Gymnastics Manager</h1>
          <nav className="space-x-4">
            <a href="/" className="hover:text-yellow-300 transition-colors font-semibold">Accueil</a>
            <a href="/competitions" className="hover:text-yellow-300 transition-colors font-semibold">Compétitions</a>
            <a href="/athletes/1" className="hover:text-yellow-300 transition-colors font-semibold">Exemple Athlète</a>
          </nav>
        </header>

        {/* Contenu principal */}
        <main className="p-8 bg-white min-h-screen">
          {children}
        </main>

        {/* Footer global minimaliste */}
        <footer className="bg-gray-100 shadow-inner p-6 text-center text-sm text-gray-700 rounded-t-xl">
          © 2025 Gymnastics Manager
        </footer>
      </body>
    </html>
  );
}
