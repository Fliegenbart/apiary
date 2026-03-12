import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg', isLoading?: boolean }>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: "bg-gradient-to-br from-primary to-amber-600 text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0",
      secondary: "bg-secondary text-white shadow-md shadow-secondary/20 hover:bg-secondary/90 active:scale-95",
      outline: "border-2 border-border bg-transparent text-foreground hover:border-primary/50 hover:bg-primary/5 active:scale-95",
      ghost: "bg-transparent text-muted-foreground hover:text-foreground hover:bg-black/5 active:scale-95",
      danger: "bg-destructive text-white shadow-md shadow-destructive/20 hover:bg-destructive/90 active:scale-95"
    };
    
    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3.5 text-base font-medium",
      lg: "px-8 py-4 text-lg font-medium w-full"
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(
          "rounded-2xl transition-all duration-200 ease-out flex items-center justify-center gap-2",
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
        {label && <label className="text-sm font-medium text-foreground/80 pl-1">{label}</label>}
        <input
          ref={ref}
          className={cn(
            "w-full px-4 py-3.5 rounded-2xl bg-white border border-border text-foreground placeholder:text-muted-foreground",
            "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200",
            error && "border-destructive focus:border-destructive focus:ring-destructive/10",
            className
          )}
          {...props}
        />
        {error && <span className="text-xs text-destructive pl-1">{error}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string, error?: string }>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-sm font-medium text-foreground/80 pl-1">{label}</label>}
        <textarea
          ref={ref}
          className={cn(
            "w-full px-4 py-3.5 rounded-2xl bg-white border border-border text-foreground placeholder:text-muted-foreground resize-none",
            "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200",
            error && "border-destructive focus:border-destructive focus:ring-destructive/10",
            className
          )}
          {...props}
        />
        {error && <span className="text-xs text-destructive pl-1">{error}</span>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export const Card = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("bg-card rounded-3xl p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-border/40", className)} {...props}>
    {children}
  </div>
);

export const Badge = ({ children, variant = 'default', className }: { children: React.ReactNode, variant?: 'default'|'success'|'warning'|'danger'|'outline', className?: string }) => {
  const variants = {
    default: "bg-primary/10 text-amber-800",
    success: "bg-secondary/10 text-secondary",
    warning: "bg-orange-100 text-orange-800",
    danger: "bg-destructive/10 text-destructive",
    outline: "border border-border text-muted-foreground"
  };
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", variants[variant], className)}>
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
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 md:relative md:mx-auto md:mt-20 md:max-w-md z-50 bg-background rounded-t-[2rem] md:rounded-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-white/50 sticky top-0 z-10 backdrop-blur-md">
              <h2 className="text-xl font-serif font-semibold">{title}</h2>
              <button onClick={onClose} className="p-2 bg-black/5 rounded-full hover:bg-black/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
