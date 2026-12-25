/**
 * Formatting helpers preserving integer precision conventions:
 * - Money: integer paisa (string or bigint/number) formatted in BDT
 * - Weight: integer grams
 * - Volume: integer millilitres
 */

export function formatBdtFromPaisa(paisa: string | bigint | number): string {
  const value = typeof paisa === 'bigint' ? Number(paisa) : Number(paisa);
  if (!Number.isFinite(value)) {
    return '৳0.00';
  }

  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
}

export function formatWeightFromGrams(grams: number): string {
  if (!Number.isFinite(grams)) {
    return '0 kg';
  }
  return `${(grams / 1000).toLocaleString('en-BD', { maximumFractionDigits: 2 })} kg`;
}

export function formatVolumeFromMl(volumeMl: number): string {
  if (!Number.isFinite(volumeMl)) {
    return '0 L';
  }
  return `${(volumeMl / 1000).toLocaleString('en-BD', { maximumFractionDigits: 2 })} L`;
}
