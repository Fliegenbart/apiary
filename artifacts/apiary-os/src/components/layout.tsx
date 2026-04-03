import React from "react";
import { Link, useLocation } from "wouter";
import { CalendarCheck2, Leaf, Menu, ShoppingBag, SunMedium } from "lucide-react";
import { motion, LayoutGroup } from "framer-motion";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const items = [
    { icon: SunMedium, label: "Heute", path: "/" },
    { icon: Leaf, label: "Völker", path: "/hives" },
    { icon: CalendarCheck2, label: "Checks", path: "/planner" },
    { icon: ShoppingBag, label: "Honig", path: "/business" },
    { icon: Menu, label: "Mehr", path: "/more" },
  ];

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md px-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="glass-nav rounded-t-[2rem] rounded-b-[1.5rem] px-2 pt-3">
        <LayoutGroup>
          <div className="flex h-16 items-center justify-around">
            {items.map((item) => {
              const isActive =
                location === item.path ||
                (item.path !== "/" && location.startsWith(item.path));
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className="group relative flex h-full w-full items-center justify-center"
                >
                  {/* Sliding active indicator */}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute top-1 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-accent"
                      style={{ boxShadow: "0 2px 10px rgba(199,154,83,0.45)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <div
                    className={cn(
                      "relative z-10 flex flex-col items-center justify-center gap-1 rounded-full px-3 py-2 transition-all duration-300",
                      isActive
                        ? "bg-surface-container-high text-primary shadow-[0_12px_25px_rgba(0,0,0,0.28)]"
                        : "text-on-surface-variant group-hover:bg-surface-container-low group-hover:text-on-surface",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 transition-transform duration-300",
                        isActive && "scale-110",
                      )}
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    <span
                      className={cn(
                        "text-[10px] font-semibold tracking-wide transition-all duration-300",
                        isActive ? "text-primary" : "text-on-surface-variant/80",
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </LayoutGroup>
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen justify-center overflow-hidden bg-background">
      {/* Gradient background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(199,154,83,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(84,58,29,0.18),transparent_26%),linear-gradient(180deg,#0f0c09_0%,#15110d_100%)]" />
      {/* Subtle honeycomb texture */}
      <div className="pointer-events-none absolute inset-0 honeycomb-bg opacity-[0.04]" />
      <div className="relative flex min-h-screen w-full max-w-md flex-col overflow-x-hidden bg-transparent pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(8rem+env(safe-area-inset-bottom))]">
        {children}
        <BottomNav />
      </div>
    </div>
  );
}
