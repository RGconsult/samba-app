import { Redirect, useLocalSearchParams } from 'expo-router';

import { BrandTabsLayout } from '@/components/brand-tabs-layout';
import { useBrand } from '@/context/app-data-context';

export default function ShopLayout() {
  const { shop } = useLocalSearchParams<{ shop: string }>();
  // A shop removed or hidden in the dashboard (e.g. from an old link) goes back to the landing screen.
  if (!useBrand(shop)) return <Redirect href="/" />;
  return <BrandTabsLayout brandId={shop} />;
}
