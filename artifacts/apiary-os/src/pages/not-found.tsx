import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <AppLayout>
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-6xl font-serif font-bold text-primary mb-4">404</h1>
          <h2 className="text-2xl font-bold mb-2">Seite nicht gefunden</h2>
          <p className="text-muted-foreground mb-8">Der Weg zurück zum Bienenstock ist verloren gegangen.</p>
          <Link href="/">
            <Button>Zurück zur Übersicht</Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
