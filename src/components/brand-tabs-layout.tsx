import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { type ColorValue, Pressable, StyleSheet, View } from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import { BrandLogo } from '@/components/brand-logo';
import { HeaderActions } from '@/components/header-actions';
import { useBrand } from '@/context/app-data-context';
import { useCart } from '@/context/cart-context';
import { useAppTheme } from '@/context/theme-context';
import { accentForTheme, hexToRgba, mixColor } from '@/utils/color';

const TAB_ICON_SIZE = 24;

function toIconColor(color: ColorValue) {
  return color === null || typeof color === 'number' ? undefined : color;
}

function TabIconPill({ focused, tintColor, children }: { focused: boolean; tintColor: string; children: ReactNode }) {
  return (
    <View style={[styles.tabIconWrap, focused && { backgroundColor: hexToRgba(tintColor, 0.16) }]}>
      {children}
    </View>
  );
}

/**
 * Shared Tabs config for a shop: Home / Menu / Cart. The header and tab
 * bar are tinted with a wash of the shop's own color (not plain white) and
 * carry a matching accent border, so the logo and icons read as part of the
 * bar's own design rather than a picture dropped on a generic one.
 */
export function BrandTabsLayout({ brandId }: { brandId: string }) {
  const brand = useBrand(brandId)!;
  const router = useRouter();
  const { totalCount } = useCart();
  const { isDark, tokens } = useAppTheme();

  const accent = accentForTheme(brand.colors.primary, isDark);
  const barBase = mixColor(brand.colors.primary, tokens.surface, isDark ? 0.08 : 0.05);
  const accentBorder = hexToRgba(accent, isDark ? 0.4 : 0.3);

  const backButton = (onPress: () => void) => () => (
    <Pressable hitSlop={10} style={styles.backButton} onPress={onPress}>
      <Ionicons name="chevron-back" size={26} color={accent} />
    </Pressable>
  );

  // Home leaves the shop for the landing screen (a screen of the root stack, so `dismissTo` pops back to it).
  // Menu → Home and Cart → Menu switch tabs within this shop: `dismissTo` can't do that — it only pops stack
  // screens, and these tabs all live on one stack screen — so they navigate to the tab instead.
  const toTab = (tab: 'index' | 'menu') => () =>
    router.navigate({ pathname: tab === 'index' ? '/[shop]' : '/[shop]/menu', params: { shop: brandId } });

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs
        backBehavior="history"
        screenOptions={{
          headerStyle: { backgroundColor: barBase },
          headerShadowVisible: false,
          headerTintColor: accent,
          headerTitle: () => <BrandLogo brandId={brandId} />,
          headerTitleAlign: 'left',
          headerRight: () => <HeaderActions tintColor={accent} />,
          tabBarActiveTintColor: accent,
          tabBarInactiveTintColor: tokens.textSecondary,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarStyle: { backgroundColor: barBase, borderTopWidth: 2, borderTopColor: accentBorder },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            headerLeft: backButton(() => router.dismissTo('/')),
            tabBarIcon: ({ color, focused }) => (
              <TabIconPill focused={focused} tintColor={accent}>
                <Ionicons name="home-outline" size={TAB_ICON_SIZE} color={toIconColor(color)} />
              </TabIconPill>
            ),
          }}
        />
        <Tabs.Screen
          name="menu"
          options={{
            title: 'Menu',
            headerLeft: backButton(toTab('index')),
            tabBarIcon: ({ color, focused }) => (
              <TabIconPill focused={focused} tintColor={accent}>
                <BrandIcon brand={brand} size={TAB_ICON_SIZE} color={color} />
              </TabIconPill>
            ),
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Cart',
            headerLeft: backButton(toTab('menu')),
            tabBarBadge: totalCount > 0 ? totalCount : undefined,
            tabBarIcon: ({ color, focused }) => (
              <TabIconPill focused={focused} tintColor={accent}>
                <Ionicons name="cart-outline" size={TAB_ICON_SIZE} color={toIconColor(color)} />
              </TabIconPill>
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  backButton: { paddingLeft: 8, paddingRight: 4, paddingVertical: 6 },
  tabIconWrap: {
    width: 46,
    height: 34,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarLabel: { fontSize: 12, fontWeight: '700' },
});
