import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { getGetMeQueryKey, useGetMe, useLogout } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui";
import { Users, TrendingUp, Settings, LogOut, ChevronRight, UserCircle } from "lucide-react";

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
    { icon: Users, label: "Community & Team", desc: "Mitglieder und Einladungen", href: "/community", color: "text-blue-500", bg: "bg-blue-50" },
    { icon: TrendingUp, label: "Business Overview", desc: "Ernten, Umsatz und Statistiken", href: "/business", color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: Settings, label: "Einstellungen", desc: "App und Benachrichtigungen", href: "#", color: "text-stone-500", bg: "bg-stone-100" },
  ];

  return (
    <AppLayout>
      <div className="p-6 pt-12">
        <header className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground">Mehr</h1>
        </header>

        <Card className="mb-8 p-5 flex items-center gap-4 bg-gradient-to-r from-stone-50 to-white">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <UserCircle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{user?.name}</h3>
            <p className="text-muted-foreground text-sm">{user?.email}</p>
          </div>
        </Card>

        <div className="space-y-3 mb-8">
          {menuItems.map(item => (
            <Link key={item.label} href={item.href} className="block">
              <Card className="p-4 flex items-center justify-between hover:border-primary/30 transition-colors active:scale-[0.98]">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.bg} ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{item.label}</h4>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
              </Card>
            </Link>
          ))}
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 text-destructive font-medium bg-destructive/5 rounded-2xl hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-5 h-5" /> Abmelden
        </button>
      </div>
    </AppLayout>
  );
}
