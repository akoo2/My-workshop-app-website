// Currency Exchange & Formatting Service

const EXCHANGE_RATE_KEY = 'sm_dollar_exchange_rate';
const DEFAULT_RATE = 1530; // 1 USD = 1,530 IQD (i.e., $100 = 153,000 IQD)

export interface ExchangeRateConfig {
  iqdPerUsd: number; // e.g. 1530 means $1 = 1,530 IQD ($100 = 153,000 IQD)
  lastUpdated: string;
}

export function getDollarExchangeRate(): number {
  try {
    const saved = localStorage.getItem(EXCHANGE_RATE_KEY);
    if (saved) {
      const parsed = parseFloat(saved);
      if (!isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to read dollar exchange rate from localStorage:', e);
  }
  return DEFAULT_RATE;
}

export function setDollarExchangeRate(rate: number): void {
  try {
    if (rate > 0) {
      localStorage.setItem(EXCHANGE_RATE_KEY, rate.toString());
      // Dispatch custom event for real-time reactivity across components
      window.dispatchEvent(new CustomEvent('dollarRateChanged', { detail: rate }));
    }
  } catch (e) {
    console.warn('Failed to save dollar exchange rate to localStorage:', e);
  }
}

/**
 * Converts USD to IQD
 */
export function convertUsdToIqd(usdAmount: number, rate: number = getDollarExchangeRate()): number {
  if (!usdAmount || isNaN(usdAmount)) return 0;
  return Math.round(usdAmount * rate);
}

/**
 * Converts IQD to USD
 */
export function convertIqdToUsd(iqdAmount: number, rate: number = getDollarExchangeRate()): number {
  if (!iqdAmount || isNaN(iqdAmount)) return 0;
  return Math.round((iqdAmount / rate) * 100) / 100;
}

/**
 * Formats USD currency e.g. $25.00
 */
export function formatUsd(amount: number): string {
  if (isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Formats IQD currency e.g. 38,250 IQD or 38,250 د.ع
 */
export function formatIqd(amount: number): string {
  if (isNaN(amount)) return '0 IQD';
  return `${Math.round(amount).toLocaleString()} IQD`;
}

/**
 * Returns dual currency display string, e.g.:
 * If primary is USD $25 -> "$25.00 (38,250 IQD)"
 * If primary is IQD 38,250 -> "38,250 IQD ($25.00)"
 */
export function formatDualCurrency(
  amount: number,
  currency: 'USD' | 'IQD' = 'IQD',
  rate: number = getDollarExchangeRate()
): { primary: string; secondary: string } {
  if (currency === 'USD') {
    const iqdVal = convertUsdToIqd(amount, rate);
    return {
      primary: formatUsd(amount),
      secondary: formatIqd(iqdVal)
    };
  } else {
    const usdVal = convertIqdToUsd(amount, rate);
    return {
      primary: formatIqd(amount),
      secondary: formatUsd(usdVal)
    };
  }
}
