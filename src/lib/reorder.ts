/**
 * Move `id` one step up/down inside an ordered list of ids and return the new
 * order. Callers then store each item's index as its `sort_order`.
 * Renumbering the whole list (instead of swapping two numbers) self-heals
 * duplicate or gappy values left by earlier edits.
 */
export function moveId(ids: number[], id: number, dir: "up" | "down"): number[] {
  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i === -1 || j < 0 || j >= ids.length) return ids;
  const next = [...ids];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
