import { useState } from "react";
import { Link, useLocation } from "wouter";
import { getGetMeQueryOptions, useLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input, Button } from "@/components/ui";
import { Leaf } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login.mutateAsync({ data: { email, password } });
      await queryClient.fetchQuery(getGetMeQueryOptions());
      setLocation("/");
    } catch (err: any) {
      setError("Login fehlgeschlagen. Bitte überprüfen Sie Ihre Daten.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
        <img src={`${import.meta.env.BASE_URL}images/auth-bg.png`} alt="Background" className="w-full h-full object-cover opacity-40 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="z-10 w-full max-w-sm flex flex-col items-center">
        <div className="w-16 h-16 bg-white/50 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-xl border border-white mb-6">
          <Leaf className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-center mb-2">Apiary OS</h1>
        <p className="text-muted-foreground text-center mb-10 text-balance">
          Willkommen zurück in Ihrer digitalen Imkerei.
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <Input 
            type="email" 
            placeholder="E-Mail Adresse" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
            className="bg-white/80 backdrop-blur-md"
          />
          <Input 
            type="password" 
            placeholder="Passwort" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
            className="bg-white/80 backdrop-blur-md"
          />
          
          {error && <div className="text-destructive text-sm text-center bg-destructive/10 py-2 rounded-xl">{error}</div>}
          
          <Button type="submit" size="lg" className="mt-4" isLoading={login.isPending}>
            Anmelden
          </Button>
        </form>

        <p className="mt-8 text-sm text-muted-foreground">
          Noch kein Konto? <Link href="/register" className="text-primary font-medium hover:underline">Hier registrieren</Link>
        </p>
      </div>
    </div>
  );
}
