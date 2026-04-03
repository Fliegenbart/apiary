import { useState } from "react";
import { Link, useLocation } from "wouter";
import { getGetMeQueryOptions, useRegister } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input, Button, Card } from "@/components/ui";
import { BrandMark } from "@/components/brand-mark";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
      setError("Das Profil konnte gerade nicht angelegt werden. Versuch es bitte noch einmal.");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(91,67,37,0.2),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(199,154,83,0.14),transparent_28%),linear-gradient(180deg,#0f0c09_0%,#15110d_100%)]" />
      <div className="absolute inset-0 opacity-35">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Hintergrund"
          className="h-full w-full object-cover opacity-22 blur-sm mix-blend-screen"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0f0c09] via-[#0f0c09]/60 to-transparent" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <motion.div
            className="mb-8 flex flex-col items-center text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <BrandMark className="mb-6 h-16 w-16" />
            <h1 className="font-sans text-4xl font-bold tracking-tight text-primary">SummSumm</h1>
            <p className="mt-3 max-w-[280px] text-balance font-sans text-lg italic text-on-surface-variant">
              Richte dein Profil ein und beginne mit einem Ort, den du gut kennst.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
          >
            <Card className="space-y-6 px-6 py-7 shadow-[0_24px_60px_rgba(0,0,0,0.32)]">
              <div>
                <p className="text-overline text-secondary">Erster Start</p>
                <h2 className="mt-1 font-sans text-2xl font-semibold text-on-surface">
                  SummSumm auf diesem Gerät starten
                </h2>
              </div>

              {/* Privacy notice — warm tinted */}
              <div className="flex items-center gap-2 rounded-2xl surface-warm px-4 py-3 text-sm text-on-surface-variant border border-tertiary-fixed-dim/15">
                <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
                Deine Daten bleiben auf diesem Gerät.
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
                  placeholder="name@beispiel.de"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  type="password"
                  label="Passwort erstellen"
                  placeholder="Wähle etwas, das du gut wiederfindest"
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
                  Profil anlegen
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </Card>
          </motion.div>

          <motion.p
            className="mt-8 text-center text-sm text-on-surface-variant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            Schon ein Profil auf diesem Gerät?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Anmelden
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
}
