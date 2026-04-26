import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getCategoryEmoji(category) {
  const cat = category?.toLowerCase() || '';
  if (cat.includes('food') || cat.includes('restaurant') || cat.includes('grocery')) return '🍔';
  if (cat.includes('transport') || cat.includes('gas') || cat.includes('travel')) return '🚗';
  if (cat.includes('house') || cat.includes('rent') || cat.includes('utility') || cat.includes('electric')) return '🏠';
  if (cat.includes('entertainment') || cat.includes('movie') || cat.includes('netflix')) return '🍿';
  if (cat.includes('health') || cat.includes('medical') || cat.includes('fitness')) return '💊';
  if (cat.includes('shopping') || cat.includes('clothing')) return '🛍️';
  if (cat.includes('education') || cat.includes('school')) return '📚';
  if (cat.includes('salary') || cat.includes('income') || cat.includes('freelance') || cat.includes('business')) return '💰';
  if (cat.includes('investment') || cat.includes('crypto') || cat.includes('stock')) return '📈';
  return '📝'; // Default
}
