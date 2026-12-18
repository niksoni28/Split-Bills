export function formatRupees(paise) {
  const sign = paise < 0 ? '-' : '';
  const rupees = Math.abs(paise) / 100;
  const text = rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}₹${text}`;
}

export function rupeesToPaise(text) {
  const value = text.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return null;
  }
  const [rupees, decimals = ''] = value.split('.');
  return Number(rupees) * 100 + Number(decimals.padEnd(2, '0'));
}