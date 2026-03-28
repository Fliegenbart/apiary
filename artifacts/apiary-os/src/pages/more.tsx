import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { getGetMeQueryKey, useGetMe, useLogout } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Badge, Card, Button } from "@/components/ui";
import { ChevronRight, LogOut, Settings, TrendingUp, UserCircle, Users, Sparkles } from "lucide-react";

export default function More() {
  const queryClient = useQueryClient();
  const { data: user } = useGetMe();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    queryClient.removeQueries({ queryKey: getGetMeQueryKey() });
    window.location.href = "/login";
  };

  const menuItems = [
    {
      icon: Users,
      label: "Gemeinschaft & Team",
      desc: "Personen einladen und Rechte vergeben",
      href: "/community",
      color: "text-primary",
      bg: "bg-secondary-container",
    },
    {
      icon: TrendingUp,
      label: "Betriebsübersicht",
      desc: "Ernte, Umsatz und Verkauf ansehen",
      href: "/business",
      color: "text-primary",
      bg: "bg-tertiary-fixed",
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <section className="relative overflow-hidden rounded-[2rem] bg-primary-container p-6 text-white shadow-[0_24px_60px_rgba(6,27,14,0.22)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_26%)]" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/65">Konto</p>
              <h1 className="mt-3 font-sans text-4xl font-bold tracking-tight text-white">Mehr für deinen Alltag</h1>
              <p className="mt-2 max-w-[20rem] text-sm leading-6 text-white/80">
                Hier findest du dein Profil, deine Werkzeuge und deine Einstellungen.
              </p>
            </div>
            <div className="rounded-full bg-white/10 p-3 text-tertiary-fixed-dim backdrop-blur-md">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </section>

        <Card className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-secondary-container text-primary">
            <UserCircle className="h-8 w-8" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-sans text-2xl font-semibold text-on-surface">{user?.name}</h2>
              <Badge variant="outline">Hauptimker</Badge>
            </div>
            <p className="mt-1 truncate text-sm text-on-surface-variant">{user?.email}</p>
          </div>
        </Card>

        <section className="space-y-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Gemeinschaft</p>
              <h2 className="mt-1 font-sans text-3xl font-bold text-primary">Team und Auswertung</h2>
          </div>

          <div className="space-y-3">
            {menuItems.map((item) => (
              <Link key={item.label} href={item.href} className="block">
                <Card className="p-4 transition-all active:scale-[0.985]">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-[1.25rem] ${item.bg} ${item.color}`}>
                        <item.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-on-surface">{item.label}</h3>
                        <p className="text-sm text-on-surface-variant">{item.desc}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-on-surface-variant/50" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">Einstellungen</p>
            <h2 className="mt-1 font-sans text-3xl font-bold text-primary">App-Einstellungen</h2>
          </div>

          <Card className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-surface-container-low text-on-surface-variant">
                  <Settings className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-on-surface">Benachrichtigungen</h3>
                  <p className="text-sm text-on-surface-variant">Meldungen und Aktualisierungen verwalten</p>
                </div>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Bald</span>
            </div>
          </Card>
        </section>

        <Button onClick={handleLogout} variant="danger" size="lg" className="mt-4">
          <LogOut className="h-4 w-4" />
          Abmelden
        </Button>
      </div>
    </AppLayout>
  );
}
