import { useEffect, useState } from "react";

import { getCategoryCounts } from "../services/api";

export type CategoryCounts = Record<string, number>;

/**
 * Loads real product counts per category so the home grid and the browse
 * filter show live numbers instead of the placeholder values that used to be
 * hardcoded in `mockData`.
 *
 * Returns `null` while loading and if the request fails, which lets callers
 * hide the badge rather than render a fabricated count.
 */
export function useCategoryCounts(): CategoryCounts | null {
  const [counts, setCounts] = useState<CategoryCounts | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getCategoryCounts(controller.signal)
      .then((categories) => {
        const next: CategoryCounts = {};

        for (const { category, count } of categories) {
          next[category] = count;
        }

        setCounts(next);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCounts(null);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return counts;
}
