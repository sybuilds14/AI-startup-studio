export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
}

const POPULAR_CODES = [
  'USD',
  'INR',
  'EUR',
  'GBP',
  'JPY',
  'AUD',
  'CAD',
  'SGD',
  'AED',
  'CHF',
  'CNY',
  'KRW',
  'BRL',
  'ZAR',
  'NGN',
  'KES',
  'MXN',
  'IDR',
  'PHP',
  'SAR',
];

const FALLBACK_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR' },
];

export function getCurrencySymbol(code: string): string {
  try {
    const parts = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: code,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    return parts.find((p) => p.type === 'currency')?.value || code;
  } catch {
    return FALLBACK_CURRENCIES.find((c) => c.code === code)?.symbol || code;
  }
}

export function getAllWorldCurrencies(): CurrencyOption[] {
  try {
    const supportedValuesOf = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf;
    if (typeof supportedValuesOf !== 'function') {
      return FALLBACK_CURRENCIES;
    }

    const codes = supportedValuesOf('currency');
    const displayNames =
      typeof Intl.DisplayNames === 'function'
        ? new Intl.DisplayNames(['en'], { type: 'currency' })
        : null;

    const mapped: CurrencyOption[] = codes.map((code) => ({
      code,
      name: displayNames?.of(code) || code,
      symbol: getCurrencySymbol(code),
    }));

    const popularSet = new Set(POPULAR_CODES);
    const popular = POPULAR_CODES.map((c) => mapped.find((m) => m.code === c)).filter(
      (x): x is CurrencyOption => Boolean(x)
    );
    const rest = mapped
      .filter((m) => !popularSet.has(m.code))
      .sort((a, b) => a.code.localeCompare(b.code));

    return [...popular, ...rest];
  } catch {
    return FALLBACK_CURRENCIES;
  }
}

export function formatCurrencyAmount(amount: number, currencyCode: string): string {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    const symbol = getCurrencySymbol(currencyCode);
    return `${symbol}${safeAmount.toLocaleString()}`;
  }
}
