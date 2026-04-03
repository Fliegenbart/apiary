import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { getGetMeQueryKey, useGetMe, useLogout } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout";
import { Badge, Button, Card } from "@/components/ui";
import {
  Bell,
  ChevronRight,
  CloudSun,
  LogOut,
  RadioTower,
  Sparkles,
  UserCircle,
  BookOpen,
} from "lucide-react";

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
      href: "/community",
      icon: RadioTower,
      label: "Nachbarschaft",
      description: "Einträge, Gäste und Umfeld",
      tint: "bg-secondary-container",
    },
    {
      href: "/conditions",
      icon: CloudSun,
      label: "Heute draußen",
      description: "Wetter, Tracht und Tagesgefühl",
      tint: "bg-tertiary-fixed",
    },
    {
      href: "/learn",
      icon: BookOpen,
      label: "Saison & Wissen",
      description: "Hinweise und Wissen",
      tint: "bg-surface-container-high",
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 px-5 pt-6 pb-8">
        <motion.section
          className="space-y-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-[74px] w-[74px] items-center justify-center rounded-full bg-secondary-container text-primary text-2xl font-bold">
              {user?.name?.charAt(0) || "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-overline text-secondary">Profil</p>
              <h1 className="truncate text-headline text-on-surface">{user?.name}</h1>
              <p className="mt-1 truncate text-sm text-on-surface-variant">{user?.email}</p>
              <Badge variant="gold" className="mt-2">
                SummSumm lokal
              </Badge>
            </div>
          </div>

          <Card variant="glass" className="space-y-2 p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <p className="font-semibold text-on-surface">Mehr</p>
            </div>
            <p className="text-sm leading-6 text-on-surface-variant">
              Hier findest du die Bereiche, die nicht unten in der Navigation liegen.
            </p>
          </Card>
        </motion.section>

        <section className="space-y-3">
          <p className="text-overline text-secondary">Weitere Bereiche</p>
          <Card variant="outlined" className="overflow-hidden p-0">
            {menuItems.map((item) => (
              <Link key={item.href} href={item.href} className="block border-b border-outline-variant/15 last:border-b-0">
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-[1rem] ${item.tint} text-primary`}>
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface">{item.label}</p>
                      <p className="text-xs text-on-surface-variant">{item.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-on-surface-variant/40" />
                </div>
              </Link>
            ))}
          </Card>
        </section>

        <section className="space-y-3">
          <p className="text-overline text-secondary">Dieses Gerät</p>
          <Card variant="outlined" className="p-0 overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-outline-variant/15">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-surface-container-low text-on-surface-variant">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Erinnerungen</p>
                  <p className="text-xs text-on-surface-variant">Benachrichtigungen und Ruhezeiten kommen später dazu</p>
                </div>
              </div>
              <Badge variant="outline">Später</Badge>
            </div>
            <div className="flex items-center gap-4 px-5 py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-surface-container-low text-on-surface-variant">
                <UserCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-on-surface">Lokal zuerst</p>
                <p className="text-xs text-on-surface-variant">Deine Daten bleiben weiter auf diesem Gerät</p>
              </div>
            </div>
          </Card>
        </section>

        <div className="pt-4">
          <Button onClick={handleLogout} variant="ghost" size="lg" className="!text-error !font-semibold">
            <LogOut className="h-4 w-4" />
            Auf diesem Gerät abmelden
          </Button>
        </div>

        <p className="pb-2 text-center text-xs text-on-surface-variant/50">SummSumm v1.0</p>
      </div>
    </AppLayout>
  );
}
