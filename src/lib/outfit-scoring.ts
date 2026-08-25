/**
 * Shared "StyleMatch score" heuristic: average pairwise Jaccard overlap of
 * style tags across the items, mapped into a 45-95 band so a single item
 * still reads as a plausible (if unproven) score. This is StyleMatch's own
 * compatibility signal, not an objective fashion truth.
 */
export function computeCompatibility(itemStyleTagSets: string[][]): number {
  if (itemStyleTagSets.length === 0) return 0;
  if (itemStyleTagSets.length === 1) return 60;

  let overlapSum = 0;
  let pairs = 0;
  for (let i = 0; i < itemStyleTagSets.length; i++) {
    for (let j = i + 1; j < itemStyleTagSets.length; j++) {
      const a = new Set(itemStyleTagSets[i]);
      const b = new Set(itemStyleTagSets[j]);
      const intersection = [...a].filter((x) => b.has(x)).length;
      const union = new Set([...a, ...b]).size || 1;
      overlapSum += intersection / union;
      pairs++;
    }
  }
  const avg = pairs ? overlapSum / pairs : 0;
  return Math.round(45 + avg * 50);
}
