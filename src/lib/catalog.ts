import { useCallback, useEffect, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';

import { getJson, mediaSource } from '@/lib/api';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  /** Price in RWF. */
  price: number;
  /** Menu subcategory pill (e.g. pizza size, chicken combo). */
  category: string;
  /** Selling unit from the dashboard (e.g. pcs, plate, cup). */
  unit: string;
  /** The product's photo, or one of its shop's photos when it has none. */
  image?: ImageSourcePropType;
}

interface CatalogResponse {
  items: {
    id: string;
    displayName: string;
    description: string;
    category: string;
    unit?: string;
    price: number;
    imageUrl: string | null;
  }[];
}

const cache = new Map<string, MenuItem[]>();

async function fetchMenu(brandId: string): Promise<MenuItem[]> {
  const data = await getJson<CatalogResponse>(`/api/catalog/${encodeURIComponent(brandId)}`);
  return data.items.map((item) => ({
    id: item.id,
    name: item.displayName,
    description: item.description,
    price: item.price,
    category: item.category,
    unit: item.unit ?? 'pcs',
    image: mediaSource(item.imageUrl),
  }));
}

/** Loads a shop's menu from the shared backend, showing the last loaded copy while it refreshes. */
export function useMenu(brandId: string) {
  const [items, setItems] = useState<MenuItem[] | undefined>(() => cache.get(brandId));
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(
    async (manual = false) => {
      setError(null);
      if (manual) setIsRefreshing(true);
      try {
        const fresh = await fetchMenu(brandId);
        cache.set(brandId, fresh);
        setItems(fresh);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load the menu.');
      } finally {
        if (manual) setIsRefreshing(false);
      }
    },
    [brandId],
  );

  useEffect(() => {
    setItems(cache.get(brandId));
    load(false);
  }, [brandId, load]);

  const reload = useCallback(() => load(true), [load]);

  return { items, error, isLoading: !items && !error, isRefreshing, reload };
}
