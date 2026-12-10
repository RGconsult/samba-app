import { useLocalSearchParams } from 'expo-router';

import { BrandMenuScreen } from '@/components/brand-menu-screen';
import { useShopId } from '@/context/shop-context';

export default function ShopMenuScreen() {
  const { shop } = useLocalSearchParams<{ shop?: string | string[] }>();
  const slug = useShopId(Array.isArray(shop) ? shop[0] : shop);
  if (!slug) return null;
  return <BrandMenuScreen brandId={slug} />;
}
