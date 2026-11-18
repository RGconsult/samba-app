import { useLocalSearchParams } from 'expo-router';

import { BrandCartScreen } from '@/components/brand-cart-screen';

export default function ShopCartScreen() {
  const { shop } = useLocalSearchParams<{ shop: string }>();
  return <BrandCartScreen brandId={shop} />;
}
