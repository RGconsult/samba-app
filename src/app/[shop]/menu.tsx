import { useLocalSearchParams } from 'expo-router';

import { BrandMenuScreen } from '@/components/brand-menu-screen';

export default function ShopMenuScreen() {
  const { shop } = useLocalSearchParams<{ shop: string }>();
  return <BrandMenuScreen brandId={shop} />;
}
