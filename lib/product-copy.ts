/** Keep existing catalog records consistent with the storefront's understated copy. */
export function cleanProductCopy(value: string): string {
  return value.replace(/\bluxur(?:y|ious|iously)\b\s*/gi, "").trim();
}
