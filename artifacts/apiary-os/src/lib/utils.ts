import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "Unbekannt";
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('de-DE', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  }).format(date);
}

export function formatDateTime(dateStr: string | null | undefined) {
  if (!dateStr) return "Unbekannt";
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('de-DE', { 
    day: '2-digit', 
    month: 'short', 
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}
