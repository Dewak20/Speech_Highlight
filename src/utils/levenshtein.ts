/**
 * Levenshtein distance with LRU cache.
 * Cache avoids recalculating distance for the same word pairs
 * during continuous transcript processing.
 */

const MAX_CACHE_SIZE = 500;
const cache = new Map<string, number>();

const getCacheKey = (a: string, b: string): string =>
    a < b ? `${a}|${b}` : `${b}|${a}`; // normalize order for symmetry

const computeDistance = (a: string, b: string): number => {
    const matrix: number[][] = [];

    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }

    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    Math.min(
                        matrix[i][j - 1] + 1, // insertion
                        matrix[i - 1][j] + 1 // deletion
                    )
                );
            }
        }
    }

    return matrix[b.length][a.length];
};

export const levenshteinDistance = (a: string, b: string): number => {
    // Trivial case optimization
    if (a === b) return 0;
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const key = getCacheKey(a, b);

    if (cache.has(key)) {
        return cache.get(key)!;
    }

    const distance = computeDistance(a, b);

    // Evict oldest entries if cache is full
    if (cache.size >= MAX_CACHE_SIZE) {
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) {
            cache.delete(firstKey);
        }
    }

    cache.set(key, distance);
    return distance;
};
