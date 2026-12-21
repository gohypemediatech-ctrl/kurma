// Withdrawn listings must stay unavailable even if older catalog records still exist.
export const RETIRED_PRODUCT_IDS = ["turtle-incense-holder"];

export function isRetiredProduct(id: string): boolean {
  return RETIRED_PRODUCT_IDS.includes(id);
}
