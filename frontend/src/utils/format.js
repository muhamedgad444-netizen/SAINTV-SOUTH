export const DEFAULT_CURRENCIES = {
  EGP: { code: 'EGP', symbol: 'EGP ', rate: 1 },
  USD: { code: 'USD', symbol: '$', rate: 0.0204 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.0188 }
};

export const CATEGORIES = ['All', 'Knitwear', 'Tops', 'Bottoms', 'Outerwear', 'Sets'];

export function formatMoney(egpAmount, currencyKey = 'EGP', currencies = DEFAULT_CURRENCIES) {
  const curr = currencies[currencyKey] || DEFAULT_CURRENCIES.EGP;
  const converted = Math.round(Number(egpAmount || 0) * curr.rate);
  return `${curr.symbol}${converted.toLocaleString('en-US')}`;
}
