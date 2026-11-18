import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';

import type { Brand } from '@/context/app-data-context';
import { isIconName } from '@/lib/api';

const ICON_FAMILIES = { Ionicons, MaterialCommunityIcons } as const;

export function BrandIcon({
  brand,
  size = 20,
  color = '#ffffff',
}: {
  brand: Brand;
  size?: number;
  color?: ColorValue;
}) {
  // The icon is typed in the dashboard; an unknown name falls back to a generic shop icon.
  if (!isIconName(brand.iconFamily, brand.iconName)) {
    return <Ionicons name="storefront-outline" size={size} color={color} />;
  }
  const Icon = ICON_FAMILIES[brand.iconFamily] as any;
  return <Icon name={brand.iconName} size={size} color={color} />;
}
