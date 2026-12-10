import { Redirect, useLocalSearchParams } from 'expo-router';

import { BrandTabsLayout } from '@/components/brand-tabs-layout';
import { useBrand } from '@/context/app-data-context';
import { ShopProvider } from '@/context/shop-context';

export default function ShopLayout() {
  const { shop } = useLocalSearchParams<{ shop?: string | string[] }>();
  const slug = Array.isArray(shop) ? shop[0] : shop;
  // A shop removed or hidden in the dashboard (e.g. from an old link) goes back to the landing screen.
  if (!slug || !useBrand(slug)) return <Redirect href="/" />;
  return (
    <ShopProvider shop={slug}>
      <BrandTabsLayout brandId={slug} />
    </ShopProvider>
  );
}
