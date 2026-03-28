import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { getGetMeQueryOptions, useLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input, Button, Card } from "@/components/ui";
import { ArrowRight, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

function getLoginErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const normalized = error.message.toLowerCase();

    if (
      normalized.includes("api-server") ||
      normalized.includes("html-seite") ||
      normalized.includes("failed to fetch") ||
      normalized.includes("networkerror") ||
      normalized.includes("load failed")
    ) {
      return "Die App erreicht den Server noch nicht. Starte zuerst den API-Server und baue die iPhone-App dann neu.";
    }
  }

  return "Login fehlgeschlagen. Bitte überprüfe deine Daten.";
}

export default function Login() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const autoDemoLogin = import.meta.env.VITE_DEMO_AUTOMATIC_LOGIN === "true";

  const performLogin = async (emailAddress: string, secret: string) => {
    setError("");
    try {
      await login.mutateAsync({ data: { email: emailAddress, password: secret } });
      await new Promise((resolve) => window.setTimeout(resolve, 400));
      await queryClient.fetchQuery(getGetMeQueryOptions());
      setLocation("/");
    } catch (err: unknown) {
      setError(getLoginErrorMessage(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  useEffect(() => {
    if (!autoDemoLogin) return;

    let cancelled = false;

    const run = async () => {
      setEmail("demo@apiary.os");
      setPassword("demo1234");
      await new Promise((resolve) => window.setTimeout(resolve, 250));

      if (cancelled) return;
      await performLogin("demo@apiary.os", "demo1234");
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [autoDemoLogin]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.16),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(25,64,47,0.14),transparent_28%),linear-gradient(180deg,#fbf9f4_0%,#f8f5ee_100%)]" />
      <div className="absolute inset-0 opacity-50">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Hintergrund"
          className="h-full w-full object-cover opacity-30 blur-sm mix-blend-multiply"
        />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <motion.div
            className="mb-8 flex flex-col items-center text-center"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container/80 text-primary shadow-[0_20px_40px_rgba(27,28,25,0.08)] backdrop-blur-md">
              <Leaf className="h-8 w-8" />
            </div>
            <h1 className="font-sans text-4xl font-bold tracking-tight text-primary">
              Apiary <span className="italic font-medium text-on-surface">OS</span>
            </h1>
            <p className="mt-3 max-w-[280px] text-balance font-sans text-lg italic text-on-surface-variant">
              Behalte deine Völker im Blick und halte alles Wichtige fest
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.08 }}
          >
            <Card className="space-y-6 px-6 py-7 shadow-[0_24px_60px_rgba(27,28,25,0.08)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Willkommen zurück</p>
                <h2 className="mt-1 font-sans text-2xl font-semibold text-on-surface">Anmelden</h2>
              </div>
              <div className="rounded-full bg-secondary-container p-3 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label="E-Mail-Adresse"
                placeholder="name@beispiel.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                type="password"
                label="Passwort"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <div className="rounded-2xl bg-error-container px-4 py-3 text-center text-sm font-medium text-on-error-container">
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="mt-2" isLoading={login.isPending}>
                Anmelden
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="grid gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => performLogin("demo@apiary.os", "demo1234")}
                className="bg-surface-container-low"
              >
                <ShieldCheck className="h-4 w-4 text-tertiary-fixed-dim" />
                Demo öffnen
              </Button>
            </div>
            </Card>
          </motion.div>

          <motion.p
            className="mt-8 text-center text-sm text-on-surface-variant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.15 }}
          >
            Noch kein Konto?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Konto erstellen
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
}
