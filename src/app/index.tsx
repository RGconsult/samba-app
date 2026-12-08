import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandCarousel } from '@/components/brand-carousel';
import { BrandIcon } from '@/components/brand-icon';
import { useAppData } from '@/context/app-data-context';
import { useCart } from '@/context/cart-context';
import { useAppTheme } from '@/context/theme-context';
import { accentForTheme } from '@/utils/color';

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

export default function LandingScreen() {
  const router = useRouter();
  const { app, brands, refresh, isRefreshing } = useAppData();
  const { items: cartItems, totalCount, totalPrice } = useCart();
  const { isDark, tokens } = useAppTheme();
  const eyebrowColor = isDark ? '#F2BB55' : '#B87A1E';

  const cartTargetShop = cartItems[0]?.brandId ?? brands[0]?.id;

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.intro}>
          {app.locationLabel ? (
            <View style={styles.eyebrowRow}>
              <Ionicons name="location-outline" size={13} color={eyebrowColor} />
              <Text style={[styles.eyebrow, { color: eyebrowColor }]}>{app.locationLabel}</Text>
            </View>
          ) : null}
          <View style={styles.serviceList}>
            {brands.map((brand) => {
              const accent = accentForTheme(brand.colors.primary, isDark);
              return (
                <Pressable
                  key={brand.id}
                  style={[styles.servicePill, { borderColor: accent, backgroundColor: tokens.surface }]}
                  onPress={() => router.push(brand.route)}
                  hitSlop={4}>
                  <BrandIcon brand={brand} size={15} color={accent} />
                  <Text style={[styles.servicePillText, { color: accent }]}>{brand.shortName}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {brands.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="storefront-outline" size={40} color={tokens.border} />
            <Text style={[styles.emptyTitle, { color: tokens.text }]}>No shops are open yet</Text>
            <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
              Enable shops under Shops in the Samba Stock dashboard to see them here.
            </Text>
            <Pressable
              disabled={isRefreshing}
              style={[styles.refreshBtn, { backgroundColor: tokens.text }]}
              onPress={refresh}>
              <Text style={[styles.refreshBtnText, { color: tokens.background }]}>
                {isRefreshing ? 'Refreshing…' : 'Refresh'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <BrandCarousel />
        )}

        {totalCount > 0 && cartTargetShop && (
          <View style={styles.cartBarWrap}>
            <Pressable
              style={[styles.cartBar, { backgroundColor: '#D2232A' }]}
              onPress={() => router.push({ pathname: '/[shop]/cart', params: { shop: cartTargetShop } })}>
              <View style={styles.cartBarLeft}>
                <View style={styles.cartCountPill}>
                  <Text style={styles.cartCountText}>{totalCount}</Text>
                </View>
                <Text style={styles.cartBarLabel}>Continue your order</Text>
              </View>
              <Text style={styles.cartBarPrice}>{formatPrice(totalPrice)}</Text>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  intro: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6, gap: 10 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eyebrow: { fontSize: 11.5, fontWeight: '800', letterSpacing: 1.4 },
  serviceList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  servicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  servicePillText: { fontSize: 13, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28 },
  emptyTitle: { fontSize: 17, fontWeight: '800' },
  emptyText: { fontSize: 13.5, textAlign: 'center', maxWidth: 280, lineHeight: 19 },
  refreshBtn: { marginTop: 6, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 10 },
  refreshBtnText: { fontSize: 14, fontWeight: '700' },
  cartBarWrap: { paddingHorizontal: 20, paddingBottom: 12 },
  cartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
      android: { elevation: 5 },
      default: {},
    }),
  },
  cartBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cartCountPill: {
    backgroundColor: '#fff',
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartCountText: { color: '#D2232A', fontSize: 12.5, fontWeight: '800' },
  cartBarLabel: { color: '#fff', fontSize: 14.5, fontWeight: '700' },
  cartBarPrice: { color: '#fff', fontSize: 14.5, fontWeight: '800' },
});
