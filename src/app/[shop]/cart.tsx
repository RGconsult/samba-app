import { useLocalSearchParams } from 'expo-router';

import { BrandCartScreen } from '@/components/brand-cart-screen';
import { useShopId } from '@/context/shop-context';

export default function ShopCartScreen() {
  const { shop } = useLocalSearchParams<{ shop?: string | string[] }>();
  const slug = useShopId(Array.isArray(shop) ? shop[0] : shop);
  if (!slug) return null;
  return <BrandCartScreen brandId={slug} />;
}
