import { useLocalSearchParams } from 'expo-router';

import { BrandHomeScreen } from '@/components/brand-home-screen';
import { useShopId } from '@/context/shop-context';

export default function ShopHomeScreen() {
  const { shop } = useLocalSearchParams<{ shop?: string | string[] }>();
  const slug = useShopId(Array.isArray(shop) ? shop[0] : shop);
  if (!slug) return null;
  return <BrandHomeScreen brandId={slug} />;
}
