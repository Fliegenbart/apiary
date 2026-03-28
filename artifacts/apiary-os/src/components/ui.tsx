import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg', isLoading?: boolean }>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: "honey-gradient text-white shadow-[0_18px_36px_rgba(6,27,14,0.22)] hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(6,27,14,0.28)] active:translate-y-0",
      secondary: "bg-secondary-container text-on-secondary-container shadow-sm hover:bg-secondary-container/80 active:translate-y-px",
      outline: "border border-outline-variant/30 bg-surface-container-low text-on-surface hover:border-outline-variant/60 hover:bg-surface-container-lowest active:translate-y-px",
      ghost: "bg-transparent text-on-surface-variant hover:bg-black/5 hover:text-on-surface active:translate-y-px",
      danger: "bg-destructive text-white shadow-[0_18px_36px_rgba(186,26,26,0.18)] hover:bg-destructive/90 active:translate-y-px"
    };
    
    const sizes = {
      sm: "px-4 py-2 text-sm rounded-xl",
      md: "px-5 py-3 text-sm font-semibold rounded-[1.15rem]",
      lg: "px-6 py-3.5 text-base font-semibold rounded-[1.25rem] w-full"
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(
          "transition-all duration-200 ease-out flex items-center justify-center gap-2",
          variants[variant],
          sizes[size],
          (isLoading || disabled) && "opacity-60 cursor-not-allowed transform-none hover:transform-none hover:shadow-none",
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string }>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="ml-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">{label}</label>}
        <input
          ref={ref}
          className={cn(
            "w-full rounded-2xl border border-transparent bg-surface-container-high px-4 py-3.5 text-on-surface placeholder:text-on-surface-variant/60 shadow-sm transition-all duration-200",
            "focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-outline-variant/70",
            error && "bg-error-container/50 text-on-error-container focus:ring-error/40",
            className
          )}
          {...props}
        />
        {error && <span className="pl-1 text-xs text-destructive">{error}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string, error?: string }>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="ml-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">{label}</label>}
        <textarea
          ref={ref}
          className={cn(
            "w-full resize-none rounded-2xl border border-transparent bg-surface-container-high px-4 py-3.5 text-on-surface placeholder:text-on-surface-variant/60 shadow-sm transition-all duration-200",
            "focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-outline-variant/70",
            error && "bg-error-container/50 text-on-error-container focus:ring-error/40",
            className
          )}
          {...props}
        />
        {error && <span className="pl-1 text-xs text-destructive">{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("bg-surface-container-lowest rounded-[2rem] p-5 shadow-[0_20px_40px_rgba(27,28,25,0.06)] border border-outline-variant/20", className)} {...props}>
    {children}
  </div>
);

export const Badge = ({ children, variant = 'default', className }: { children: React.ReactNode, variant?: 'default'|'success'|'warning'|'danger'|'outline', className?: string }) => {
  const variants = {
    default: "bg-secondary-container text-on-secondary-container",
    success: "bg-primary-fixed text-primary",
    warning: "bg-tertiary-fixed text-on-tertiary-fixed",
    danger: "bg-error-container text-error",
    outline: "border border-outline-variant/30 bg-surface-container-low text-on-surface-variant"
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide", variants[variant], className)}>
      {children}
    </span>
  );
}

export const Dialog = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children: React.ReactNode }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 flex max-h-[90vh] flex-col overflow-hidden bg-surface-container-lowest shadow-[0_-20px_60px_rgba(27,28,25,0.12)] md:relative md:mx-auto md:mt-20 md:max-w-md md:rounded-[2rem] rounded-t-[2rem]"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline-variant/20 bg-surface-container-low/85 p-6 backdrop-blur-md">
              <h2 className="font-sans text-xl font-semibold">{title}</h2>
              <button onClick={onClose} className="rounded-full bg-black/5 p-2 transition-colors hover:bg-black/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
