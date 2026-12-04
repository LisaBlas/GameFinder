import type { Filter } from '../context/FilterContext';

type Signal = { id: number; name: string };
export function similarGameFilters(seed: { genres: Signal[]; themes: Signal[]; keywords: Signal[] }): Filter[] {
  const picks = (values: Signal[], category: string, limit: number): Filter[] =>
    values.slice(0, limit).map(value => ({
      ...value, category, mode: 'include', compositeId: `${category}-${value.id}`,
    }));
  return [...picks(seed.genres, 'genres', 1), ...picks(seed.themes, 'themes', 1), ...picks(seed.keywords, 'Keywords', 2)];
}
