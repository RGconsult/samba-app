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
  /** The product's photo, or one of its shop's photos when it has none. */
  image?: ImageSourcePropType;
}

interface CatalogResponse {
  items: { id: string; displayName: string; description: string; category: string; price: number; imageUrl: string | null }[];
}

const cache = new Map<string, MenuItem[]>();

async function fetchMenu(brandId: string): Promise<MenuItem[]> {
  const data = await getJson<CatalogResponse>(`/api/catalog/${brandId}`);
  return data.items.map((item) => ({
    id: item.id,
    name: item.displayName,
    description: item.description,
    price: item.price,
    category: item.category,
    image: mediaSource(item.imageUrl),
  }));
}

/** Loads a shop's menu from the shared backend, showing the last loaded copy while it refreshes. */
export function useMenu(brandId: string) {
  const [items, setItems] = useState<MenuItem[] | undefined>(() => cache.get(brandId));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const fresh = await fetchMenu(brandId);
      cache.set(brandId, fresh);
      setItems(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the menu.');
    }
  }, [brandId]);

  useEffect(() => {
    setItems(cache.get(brandId));
    load();
  }, [brandId, load]);

  return { items, error, isLoading: !items && !error, reload: load };
}
