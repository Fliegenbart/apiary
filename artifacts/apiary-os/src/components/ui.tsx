import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence, type HTMLMotionProps } from "framer-motion";
import { X, Loader2 } from "lucide-react";

/* ═══════════════════════════════════════════
   Button
   ═══════════════════════════════════════════ */

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "accent";
    size?: "sm" | "md" | "lg";
    rounded?: boolean;
    isLoading?: boolean;
  }
>(({ className, variant = "primary", size = "md", rounded, isLoading, children, disabled, ...props }, ref) => {
  const variants = {
    primary:
      "honey-gradient text-accent-foreground border border-[#e2bf84]/20 shadow-[0_18px_36px_rgba(199,154,83,0.2)] hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(199,154,83,0.28)] active:translate-y-0",
    secondary:
      "bg-surface-container-high text-primary border border-outline-variant/80 shadow-[0_14px_28px_rgba(0,0,0,0.22)] hover:bg-surface-container-highest active:translate-y-px",
    outline:
      "border border-outline-variant/80 bg-surface-container-low/85 text-on-surface hover:border-secondary/70 hover:bg-surface-container-lowest active:translate-y-px",
    ghost:
      "bg-transparent text-on-surface-variant hover:bg-white/5 hover:text-on-surface active:translate-y-px",
    danger:
      "bg-destructive text-white shadow-[0_18px_36px_rgba(186,26,26,0.18)] hover:bg-destructive/90 active:translate-y-px",
    accent:
      "bg-primary text-primary-foreground border border-primary/20 shadow-[0_18px_36px_rgba(241,225,194,0.08)] hover:-translate-y-0.5 hover:bg-primary-fixed active:translate-y-0 font-semibold",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm rounded-xl",
    md: "px-5 py-3 text-sm font-semibold rounded-[1.15rem]",
    lg: "px-6 py-3.5 text-base font-semibold rounded-[1.25rem] w-full",
  };

  return (
    <button
      ref={ref}
      disabled={isLoading || disabled}
      className={cn(
        "transition-all duration-200 ease-out flex items-center justify-center gap-2",
        variants[variant],
        sizes[size],
        rounded && "!rounded-full",
        (isLoading || disabled) &&
          "opacity-60 cursor-not-allowed transform-none hover:transform-none hover:shadow-none",
        className,
      )}
      {...props}
    >
      {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </button>
  );
});
Button.displayName = "Button";

/* ═══════════════════════════════════════════
   Input
   ═══════════════════════════════════════════ */

export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }
>(({ className, label, error, ...props }, ref) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label className="ml-1 text-overline text-secondary">{label}</label>}
      <input
        ref={ref}
        className={cn(
          "w-full rounded-2xl border border-transparent bg-surface-container-high px-4 py-3.5 text-on-surface placeholder:text-on-surface-variant/60 shadow-sm transition-all duration-200",
          "focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-accent/40",
          error && "bg-error-container/50 text-on-error-container focus:ring-error/40",
          className,
        )}
        {...props}
      />
      {error && <span className="pl-1 text-xs text-destructive">{error}</span>}
    </div>
  );
});
Input.displayName = "Input";

/* ═══════════════════════════════════════════
   Textarea
   ═══════════════════════════════════════════ */

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }
>(({ className, label, error, ...props }, ref) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label className="ml-1 text-overline text-secondary">{label}</label>}
      <textarea
        ref={ref}
        className={cn(
          "w-full resize-none rounded-2xl border border-transparent bg-surface-container-high px-4 py-3.5 text-on-surface placeholder:text-on-surface-variant/60 shadow-sm transition-all duration-200",
          "focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-accent/40",
          error && "bg-error-container/50 text-on-error-container focus:ring-error/40",
          className,
        )}
        {...props}
      />
      {error && <span className="pl-1 text-xs text-destructive">{error}</span>}
    </div>
  );
});
Textarea.displayName = "Textarea";

/* ═══════════════════════════════════════════
   Card — with variant prop
   ═══════════════════════════════════════════ */

type CardVariant = "default" | "elevated" | "outlined" | "filled" | "glass" | "warm";

export const Card = ({
  className,
  variant = "default",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) => {
  const variants: Record<CardVariant, string> = {
    default:
      "bg-surface-container-lowest rounded-[2rem] p-5 shadow-[0_20px_40px_rgba(0,0,0,0.28)] border border-outline-variant/70",
    elevated:
      "bg-surface-container-lowest rounded-[2rem] p-5 shadow-[0_28px_70px_rgba(0,0,0,0.36)] border border-outline-variant/40",
    outlined:
      "bg-surface-container-lowest rounded-[2rem] p-5 shadow-none border border-outline-variant/90",
    filled:
      "bg-surface-container-low rounded-[2rem] p-5 shadow-none border border-outline-variant/40",
    glass:
      "bg-surface-container-lowest/80 backdrop-blur-md rounded-[2rem] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.32)] border border-outline-variant/50",
    warm:
      "rounded-[2rem] p-5 shadow-[0_18px_40px_rgba(128,84,30,0.18)] border border-tertiary-fixed-dim/20 surface-warm",
  };

  return (
    <div className={cn(variants[variant], className)} {...props}>
      {children}
    </div>
  );
};

/* ═══════════════════════════════════════════
   Badge — with gold/sage variants and size
   ═══════════════════════════════════════════ */

export const Badge = ({
  children,
  variant = "default",
  size = "sm",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "outline" | "gold" | "sage";
  size?: "sm" | "lg";
  className?: string;
}) => {
  const variants = {
    default: "bg-secondary-container text-on-secondary-container",
    success: "bg-primary-container text-primary-fixed",
    warning: "bg-tertiary-fixed text-on-tertiary-fixed",
    danger: "bg-error-container text-error",
    outline: "border border-outline-variant/70 bg-surface-container-low text-on-surface-variant",
    gold: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    sage: "bg-secondary-container text-on-secondary-container",
  };

  const sizes = {
    sm: "px-3 py-1 text-[11px]",
    lg: "px-4 py-1.5 text-xs",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold tracking-wide",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  );
};

/* ═══════════════════════════════════════════
   Dialog — with drag handle + snappier spring
   ═══════════════════════════════════════════ */

export const Dialog = ({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 30, stiffness: 350 }}
            className="fixed bottom-0 left-0 right-0 z-50 flex max-h-[90vh] flex-col overflow-hidden bg-surface-container-lowest shadow-[0_-24px_60px_rgba(0,0,0,0.45)] md:relative md:mx-auto md:mt-20 md:max-w-md md:rounded-[2rem] rounded-t-[2rem] border border-outline-variant/50"
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-0">
              <div className="h-1 w-10 rounded-full bg-outline-variant/30" />
            </div>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline-variant/20 bg-surface-container-low/85 px-6 pt-4 pb-5 backdrop-blur-md">
              <h2 className="font-sans text-xl font-semibold">{title}</h2>
              <button
                onClick={onClose}
                className="rounded-full bg-white/5 p-2 transition-colors hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════════
   SectionHeader — DRYs up the overline+title pattern
   ═══════════════════════════════════════════ */

export const SectionHeader = ({
  overline,
  title,
  action,
  className,
}: {
  overline: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex items-end justify-between gap-4", className)}>
    <div>
      <p className="text-overline text-secondary">{overline}</p>
      <h2 className="mt-1 text-headline text-primary">{title}</h2>
    </div>
    {action}
  </div>
);

/* ═══════════════════════════════════════════
   StatValue — compact metric with colored dot
   ═══════════════════════════════════════════ */

type StatAccent = "primary" | "tertiary" | "secondary" | "error";

export const StatValue = ({
  label,
  value,
  accent = "primary",
  className,
}: {
  label: string;
  value: string | number;
  accent?: StatAccent;
  className?: string;
}) => {
  const dotColors: Record<StatAccent, string> = {
    primary: "bg-primary",
    tertiary: "bg-accent",
    secondary: "bg-secondary",
    error: "bg-error",
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-center gap-2">
        <span className={cn("h-2 w-2 rounded-full", dotColors[accent])} />
        <span className="text-overline text-secondary">{label}</span>
      </div>
      <p className="font-sans text-3xl font-semibold text-on-surface">{value}</p>
    </div>
  );
};

/* ═══════════════════════════════════════════
   EmptyState — branded empty view
   ═══════════════════════════════════════════ */

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-[2rem] bg-surface-container-lowest border border-outline-variant/20 px-6 py-10 text-center",
      className,
    )}
  >
    <div className="absolute inset-0 honeycomb-bg opacity-[0.04]" />
    <div className="relative space-y-4">
      <div className="mx-auto flex h-16 w-16 items-center justify-center">
        <HexIcon accent="secondary">
          <Icon className="h-7 w-7" />
        </HexIcon>
      </div>
      <div className="space-y-2">
        <h3 className="text-headline text-on-surface">{title}</h3>
        <p className="text-sm leading-6 text-on-surface-variant max-w-[280px] mx-auto">{description}</p>
      </div>
      {action}
    </div>
  </div>
);

/* ═══════════════════════════════════════════
   HexIcon — hexagonal icon wrapper
   ═══════════════════════════════════════════ */

export const HexIcon = ({
  children,
  accent = "primary",
  size = "md",
  className,
}: {
  children: React.ReactNode;
  accent?: "primary" | "secondary" | "tertiary";
  size?: "sm" | "md" | "lg";
  className?: string;
}) => {
  const accents = {
    primary: "bg-primary-fixed text-primary",
    secondary: "bg-secondary-container text-primary",
    tertiary: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  };

  const sizes = {
    sm: "h-10 w-10",
    md: "h-14 w-14",
    lg: "h-16 w-16",
  };

  return (
    <div
      className={cn(
        "flex items-center justify-center",
        accents[accent],
        sizes[size],
        className,
      )}
      style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
    >
      {children}
    </div>
  );
};

/* ═══════════════════════════════════════════
   HoneycombDecoration — decorative hex cluster SVG
   ═══════════════════════════════════════════ */

export const HoneycombDecoration = ({
  className,
  color = "#ffba35",
  opacity = 0.15,
}: {
  className?: string;
  color?: string;
  opacity?: number;
}) => (
  <svg
    className={cn("pointer-events-none", className)}
    viewBox="0 0 120 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Center hex */}
    <polygon
      points="60,10 90,27 90,61 60,78 30,61 30,27"
      fill={color}
      fillOpacity={opacity}
      stroke={color}
      strokeWidth="0.5"
      strokeOpacity={opacity * 1.5}
    />
    {/* Top-right hex */}
    <polygon
      points="90,27 120,44 120,78 90,95 60,78 60,44"
      fill={color}
      fillOpacity={opacity * 0.6}
      stroke={color}
      strokeWidth="0.5"
      strokeOpacity={opacity}
    />
    {/* Bottom-left hex */}
    <polygon
      points="30,61 60,78 60,112 30,129 0,112 0,78"
      fill={color}
      fillOpacity={opacity * 0.4}
      stroke={color}
      strokeWidth="0.5"
      strokeOpacity={opacity * 0.8}
    />
    {/* Bottom-right hex */}
    <polygon
      points="60,78 90,95 90,129 60,146 30,129 30,95"
      fill={color}
      fillOpacity={opacity * 0.7}
      stroke={color}
      strokeWidth="0.5"
      strokeOpacity={opacity}
    />
    {/* Top-left hex (small) */}
    <polygon
      points="30,27 60,10 60,44 30,61 0,44 0,10"
      fill={color}
      fillOpacity={opacity * 0.3}
      stroke={color}
      strokeWidth="0.5"
      strokeOpacity={opacity * 0.6}
    />
  </svg>
);

/* ═══════════════════════════════════════════
   HoneycombLoader — branded loading indicator
   ═══════════════════════════════════════════ */

export const HoneycombLoader = ({ className }: { className?: string }) => {
  const hexPoints = (cx: number, cy: number, r: number) => {
    return Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
    }).join(" ");
  };

  const r = 10;
  const dy = r * Math.sqrt(3);
  const hexes = [
    { cx: 30, cy: 30, delay: 0 },
    { cx: 30 + r * 1.5, cy: 30 - dy / 2, delay: 0.15 },
    { cx: 30 + r * 1.5, cy: 30 + dy / 2, delay: 0.3 },
    { cx: 30, cy: 30 + dy, delay: 0.45 },
    { cx: 30 - r * 1.5, cy: 30 + dy / 2, delay: 0.6 },
    { cx: 30 - r * 1.5, cy: 30 - dy / 2, delay: 0.75 },
    { cx: 30, cy: 30 - dy, delay: 0.9 },
  ];

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <svg viewBox="0 0 60 65" className="h-12 w-12">
        {hexes.map((h, i) => (
          <polygon
            key={i}
            points={hexPoints(h.cx, h.cy, r * 0.9)}
            fill="#ffba35"
            fillOpacity="0.12"
            stroke="#ffba35"
            strokeWidth="0.5"
            strokeOpacity="0.3"
          >
            <animate
              attributeName="fill-opacity"
              values="0.08;0.6;0.08"
              dur="1.4s"
              begin={`${h.delay}s`}
              repeatCount="indefinite"
            />
          </polygon>
        ))}
      </svg>
      <span className="text-overline text-secondary">SummSumm lädt</span>
    </div>
  );
};

/* ═══════════════════════════════════════════
   PageLoader — full-page branded loader
   ═══════════════════════════════════════════ */

export const PageLoader = () => (
  <div className="flex min-h-[70vh] items-center justify-center">
    <HoneycombLoader />
  </div>
);

/* ═══════════════════════════════════════════
   StatPill — compact inline stat capsule
   ═══════════════════════════════════════════ */

export const StatPill = ({
  icon: Icon,
  value,
  label,
  accent = "primary",
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string | number;
  label: string;
  accent?: "primary" | "tertiary" | "error";
  className?: string;
}) => {
  const accents = {
    primary: "bg-primary-fixed/60 text-primary",
    tertiary: "bg-tertiary-fixed/60 text-on-tertiary-fixed-variant",
    error: "bg-error-container/60 text-error",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-full px-4 py-2.5 bg-surface-container-lowest border border-outline-variant/15 shadow-sm",
        className,
      )}
    >
      <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", accents[accent])}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <span className="font-sans text-xl font-bold text-on-surface">{value}</span>
      <span className="text-xs text-on-surface-variant">{label}</span>
    </div>
  );
};
