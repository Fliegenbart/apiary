import { Link } from "wouter";
import { Button, Card } from "@/components/ui";
import { ArrowLeft, Leaf, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-6 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(89,97,86,0.14),transparent_26%),linear-gradient(180deg,#fbf9f4_0%,#f8f5ee_100%)]" />
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-sm space-y-6 px-6 py-8 text-center shadow-[0_24px_60px_rgba(27,28,25,0.08)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-secondary-container text-primary">
            <Leaf className="h-8 w-8" />
          </div>
          <div className="space-y-3">
            <p className="font-sans text-6xl font-bold tracking-tight text-primary">404</p>
            <h1 className="font-sans text-2xl font-semibold text-on-surface">Oh nein. Wir haben die Spur verloren.</h1>
            <p className="text-sm leading-6 text-on-surface-variant">
              Diese Seite gibt es nicht. Geh zurück zur Übersicht und mach dort weiter.
            </p>
          </div>
          <Link href="/">
            <Button size="lg">
              <ArrowLeft className="h-4 w-4" />
              Zur Übersicht
            </Button>
          </Link>
          <div className="flex items-center justify-center gap-2 text-xs text-on-surface-variant">
            <Sparkles className="h-3.5 w-3.5" />
            Apiary OS
          </div>
        </Card>
      </div>
    </div>
  );
}
