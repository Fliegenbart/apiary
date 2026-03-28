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
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md px-3 pb-3">
      <div className="glass-nav rounded-t-[2rem] rounded-b-[1.5rem] px-2 pt-3">
        <div className="flex h-16 items-center justify-around">
        {items.map((item) => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          const Icon = item.icon;
          return (
              <Link key={item.path} href={item.path} className="group relative flex h-full w-full items-center justify-center">
              <span className={cn(
                "absolute top-1 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-primary transition-all duration-300",
                isActive ? "opacity-100" : "opacity-0"
              )} />
              <div className={cn(
                "relative z-10 flex flex-col items-center justify-center gap-1 rounded-full px-3 py-2 transition-all duration-300",
                isActive ? "bg-surface-container-lowest text-primary shadow-[0_12px_25px_rgba(27,28,25,0.08)]" : "text-on-surface-variant group-hover:bg-surface-container-low group-hover:text-on-surface"
              )}>
                <Icon className={cn("h-5 w-5 transition-transform duration-300", isActive && "scale-110")} strokeWidth={isActive ? 2.5 : 2} />
                <span className={cn(
                  "text-[10px] font-semibold tracking-wide transition-all duration-300",
                  isActive ? "text-primary" : "text-on-surface-variant/80"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
        </div>
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen justify-center overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,186,53,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(89,97,86,0.12),transparent_26%),linear-gradient(180deg,#fbf9f4_0%,#f8f5ee_100%)]" />
      <div className="relative flex min-h-screen w-full max-w-md flex-col overflow-x-hidden bg-transparent pb-44">
        {children}
        <BottomNav />
      </div>
    </div>
  );
}
