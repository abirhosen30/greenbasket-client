import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes safely without conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a numeric price cleanly in BDT (৳) with two decimal places.
 */
export function formatCurrency(amount: number): string {
  return `৳${amount.toFixed(2)}`;
}
