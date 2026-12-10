import { createContext, useContext, type ReactNode } from 'react';

const ShopContext = createContext<string | undefined>(undefined);

/**
 * Shares the validated dynamic `[shop]` slug from `[shop]/_layout.tsx` with all
 * nested tab screens (`index`, `menu`, `cart`). In Expo Router, tapping a tab
 * bar button does not always re-pass parent dynamic params into child tab
 * screens' `useLocalSearchParams()`, which previously caused `shop` to be
 * undefined on Menu and Cart.
 */
export function ShopProvider({ shop, children }: { shop: string; children: ReactNode }) {
  return <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>;
}

export function useShopId(fallback?: string): string | undefined {
  const fromContext = useContext(ShopContext);
  return fromContext ?? fallback;
}
