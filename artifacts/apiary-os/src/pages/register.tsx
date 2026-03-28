import { useState } from "react";
import { Link, useLocation } from "wouter";
import { getGetMeQueryOptions, useRegister } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input, Button, Card } from "@/components/ui";
import { ArrowRight, Leaf, Sparkles, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function Register() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const register = useRegister();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await register.mutateAsync({ data: { name, email, password } });
      await queryClient.fetchQuery(getGetMeQueryOptions());
      setLocation("/");
    } catch (err: any) {
      setError("Registrierung fehlgeschlagen. Bitte versuchen Sie es erneut.");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(89,97,86,0.16),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(255,186,53,0.15),transparent_28%),linear-gradient(180deg,#fbf9f4_0%,#f8f5ee_100%)]" />
      <div className="absolute inset-0 opacity-45">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Hintergrund"
          className="h-full w-full object-cover opacity-25 blur-sm mix-blend-multiply"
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
              Lege dein Stockbuch an und starte mit klaren Einträgen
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
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Konto erstellen</p>
                <h2 className="mt-1 font-sans text-2xl font-semibold text-on-surface">Dein Stockbuch beginnt hier</h2>
              </div>
              <div className="rounded-full bg-secondary-container p-3 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
              <ShieldCheck className="h-4 w-4 text-secondary" />
                In weniger als einer Minute bist du startklar.
              </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="text"
                label="Vollständiger Name"
                placeholder="Dein Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                type="email"
                label="E-Mail-Adresse"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                type="password"
                label="Passwort erstellen"
                placeholder="Mindestens 6 Zeichen"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <div className="rounded-2xl bg-error-container px-4 py-3 text-center text-sm font-medium text-on-error-container">
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="mt-2" isLoading={register.isPending}>
                Konto erstellen
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            </Card>
          </motion.div>

          <motion.p
            className="mt-8 text-center text-sm text-on-surface-variant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.15 }}
          >
            Schon dabei?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Anmelden
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
}
