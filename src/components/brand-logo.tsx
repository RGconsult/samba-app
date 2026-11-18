import { Image, StyleSheet, Text, View } from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import { useAppData, type Brand } from '@/context/app-data-context';
import { useAppTheme } from '@/context/theme-context';
import { accentForTheme } from '@/utils/color';

const LOGO_HEIGHT = 32;

/** One shop's real logo art at a given height, picking the dark-mode variant when one exists. */
function BrandLogoImage({ brand, height, isDark }: { brand: Brand; height: number; isDark: boolean }) {
  const source = isDark && brand.logoDark ? brand.logoDark : brand.logo;
  if (!source) return null;
  return (
    <Image
      source={source}
      resizeMode="contain"
      style={{ height, width: height * brand.logoAspectRatio, backgroundColor: 'transparent' }}
    />
  );
}

/**
 * Header logo, always pinned to the left. With no brandId (the landing
 * screen), renders the app's wordmark in the same flowing script style
 * as the real shop logos. With a brandId, it renders that shop's own logo
 * followed by its full name, or the placeholder badge+text style for shops
 * without a logo uploaded yet.
 */
export function BrandLogo({ brandId }: { brandId?: string }) {
  const { isDark } = useAppTheme();
  const { app, brandsById } = useAppData();
  const brand = brandId ? brandsById.get(brandId) : undefined;

  if (!brand) {
    const wordmarkColor = isDark ? '#F5ECDD' : '#2B2420';

    return (
      <Text style={styles.logoTitle} numberOfLines={1}>
        <Text style={[styles.sambaScript, { color: wordmarkColor }]}>{app.wordmark}</Text>
      </Text>
    );
  }

  const accent = accentForTheme(brand.colors.primary, isDark);

  return (
    <View style={styles.row}>
      {brand.logo ? (
        <BrandLogoImage brand={brand} height={LOGO_HEIGHT} isDark={isDark} />
      ) : (
        <View style={[styles.badge, { backgroundColor: brand.colors.primary }]}>
          <BrandIcon brand={brand} size={18} />
        </View>
      )}
      <Text style={[styles.brandTitle, { color: accent }]} numberOfLines={1}>
        {brand.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' },
  badge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brandTitle: { fontSize: 16, fontWeight: '700' },
  logoTitle: { alignSelf: 'flex-start' },
  sambaScript: { fontFamily: 'KaushanScript_400Regular', fontSize: 34 },
});
