import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Calendar, CloudSun, BookOpen, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const items = [
    { icon: Home, label: "Übersicht", path: "/" },
    { icon: Calendar, label: "Planer", path: "/planner" },
    { icon: CloudSun, label: "Bedingungen", path: "/conditions" },
    { icon: BookOpen, label: "Lernen", path: "/learn" },
    { icon: Menu, label: "Mehr", path: "/more" },
  ];

  return (
    <div className="fixed bottom-0 w-full glass-nav pb-safe pt-2 px-2 z-30 md:max-w-md md:left-1/2 md:-translate-x-1/2 md:border-x md:rounded-t-3xl shadow-[0_-10px_40px_rgb(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16">
        {items.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          const Icon = item.icon;
          return (
            <Link key={item.path} href={item.path} className="flex flex-col items-center justify-center w-full h-full relative group">
              <div className={cn(
                "p-1.5 rounded-xl transition-all duration-300 relative z-10",
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              )}>
                <Icon className={cn("w-6 h-6 transition-transform duration-300", isActive && "scale-110")} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={cn(
                "text-[10px] font-medium transition-all duration-300",
                isActive ? "text-primary opacity-100" : "text-muted-foreground opacity-70"
              )}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute top-0 w-10 h-1 bg-primary rounded-full blur-[2px] opacity-40 animate-in fade-in zoom-in" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background md:bg-stone-100 flex justify-center">
      <div className="w-full md:max-w-md bg-background min-h-screen relative shadow-2xl overflow-x-hidden flex flex-col pb-24">
        {children}
        <BottomNav />
      </div>
    </div>
  );
}
