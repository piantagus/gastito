import { ExchangeRate } from '../types';

/**
 * Fetch latest exchange rates (stub - not connected to any API yet)
 */
export async function fetchExchangeRates(_base: string = 'USD'): Promise<ExchangeRate[]> {
  console.warn('fetchExchangeRates: no API configured yet. Returning empty rates.');
  return [];
}

/**
 * Get conversion rate between two currencies (stub)
 */
export async function getExchangeRate(from: string, to: string): Promise<number> {
  if (from === to) return 1;
  console.warn(`getExchangeRate: no API configured yet. Returning 1 for ${from}->${to}.`);
  return 1;
}

/**
 * Convert amount from one currency to another (stub)
 */
export async function convertCurrency(
  amount: number,
  from: string,
  to: string
): Promise<number> {
  if (from === to) return amount;
  console.warn(`convertCurrency: no API configured yet. Returning original amount.`);
  return amount;
}

/**
 * Format currency amount for display
 */
export function formatCurrency(
  amount: number,
  currency: string,
  locale: string = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).formatToParts(0).find(part => part.type === 'currency')?.value || currency;
}