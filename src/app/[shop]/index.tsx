import { useLocalSearchParams } from 'expo-router';

import { BrandHomeScreen } from '@/components/brand-home-screen';

export default function ShopHomeScreen() {
  const { shop } = useLocalSearchParams<{ shop: string }>();
  return <BrandHomeScreen brandId={shop} />;
}
