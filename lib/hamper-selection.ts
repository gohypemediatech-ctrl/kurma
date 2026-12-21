export const HAMPER_FRAGRANCE_IDS = [
  "fragrance-earth",
  "fragrance-water",
  "fragrance-fire",
  "fragrance-air",
  "fragrance-space",
] as const;

export function isHamperFragrance(id: string): boolean {
  return HAMPER_FRAGRANCE_IDS.some((fragranceId) => fragranceId === id);
}

export function countHamperFragrances(selection: Record<string, number>): number {
  return HAMPER_FRAGRANCE_IDS.reduce((total, id) => total + (selection[id] || 0), 0);
}

export function isHamperSelectionComplete(selection: Record<string, number>): boolean {
  return countHamperFragrances(selection) === HAMPER_FRAGRANCE_IDS.length &&
    Object.entries(selection).every(([id, quantity]) =>
      Number.isInteger(quantity) && quantity > 0 && (isHamperFragrance(id) || quantity === 1)
    );
}

/** Allow any mix of five fragrance boxes and one of each optional accessory. */
export function updateHamperSelection(
  selection: Record<string, number>,
  id: string,
  delta: number,
): Record<string, number> {
  const currentQuantity = selection[id] || 0;
  const limit = isHamperFragrance(id)
    ? Math.max(0, 5 - countHamperFragrances(selection) + currentQuantity)
    : 1;
  const quantity = Math.min(limit, Math.max(0, currentQuantity + delta));
  const next = { ...selection };
  if (quantity === 0) delete next[id];
  else next[id] = quantity;
  return next;
}
