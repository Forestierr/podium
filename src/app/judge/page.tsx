"use client";

import { useMutation } from "convex/react";
import { motion } from "framer-motion";
import { KeyRound, ShieldAlert, Loader2, ArrowRight } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { api } from "convex/_generated/api";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

export default function JudgeManualLoginPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fingerprint, setFingerprint] = useState("");
  const checkRateLimit = useMutation(api.judge.checkRateLimit);

  // Simple client fingerprint to track attempts even if code changes
  useEffect(() => {
    let fp = localStorage.getItem("judge_fp");
    if (!fp) {
      fp = Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem("judge_fp", fp);
    }
    setFingerprint(fp);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsLoading(true);
    try {
      // 1. Check Rate Limit in Convex
      await checkRateLimit({ key: fingerprint });

      // 2. Attempt login
      const result = await signIn("judge-code", {
        code: code.trim().toUpperCase(),
        redirect: false,
      });

      if (result?.error) {
        toast.error("Code d'accès invalide.");
      } else {
        toast.success("Connexion réussie !");
        router.push("/competition"); // Or redirect to specific competition if info was in session
      }
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex justify-center mb-8">
          <div className="p-4 rounded-2xl bg-primary text-primary-foreground shadow-xl">
            <KeyRound size={40} />
          </div>
        </div>

        <Card className="border-none shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">Espace Juge</CardTitle>
            <CardDescription>
              Veuillez saisir votre code d'accès personnel pour accéder aux feuilles de notation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code d'accès</Label>
                <div className="relative">
                  <Input
                    id="code"
                    placeholder="EX: ABCD-123"
                    className="text-center text-2xl font-mono tracking-widest uppercase h-14"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-bold" 
                disabled={isLoading || !code.trim()}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Se connecter <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-2">
            <div className="flex items-center text-xs text-muted-foreground bg-muted p-3 rounded-lg w-full">
              <ShieldAlert className="h-4 w-4 mr-2 shrink-0" />
              <p>
                Par mesure de sécurité, le nombre de tentatives est limité. Si vous avez perdu votre code, contactez l'organisateur.
              </p>
            </div>
            <Button variant="link" className="text-xs" asChild>
              <a href="/">Retour à l'accueil</a>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
