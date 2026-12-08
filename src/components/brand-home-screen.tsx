import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnnouncementCarousel } from '@/components/announcement-carousel';
import { BrandBanner } from '@/components/brand-banner';
import { BrandIcon } from '@/components/brand-icon';
import { ProductDetailModal } from '@/components/product-detail-modal';
import { useAppData, useBrand } from '@/context/app-data-context';
import { useCart } from '@/context/cart-context';
import { useAppTheme } from '@/context/theme-context';
import { useMenu, type MenuItem } from '@/lib/catalog';
import { accentForTheme, hexToRgba } from '@/utils/color';

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

export function BrandHomeScreen({ brandId }: { brandId: string }) {
  const brand = useBrand(brandId);
  const { refresh: refreshApp } = useAppData();
  const { items, isLoading, isRefreshing, reload } = useMenu(brandId);
  const { items: cartItems, addItem } = useCart();
  const router = useRouter();
  const { tokens, isDark } = useAppTheme();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [pullRefreshing, setPullRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setPullRefreshing(true);
    try {
      await Promise.all([refreshApp(), reload()]);
    } finally {
      setPullRefreshing(false);
    }
  }, [refreshApp, reload]);

  if (!brand) return null;

  const accent = accentForTheme(brand.colors.primary, isDark);
  const popularItems = (items ?? []).slice(0, 4);
  const menuCount = items?.length ?? brand.productCount;
  const openMenu = () => router.navigate({ pathname: '/[shop]/menu', params: { shop: brandId } });
  const selectedInCart = selectedItem ? cartItems.find((c) => c.id === selectedItem.id)?.qty ?? 0 : 0;

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={pullRefreshing || isRefreshing}
            onRefresh={onRefresh}
            tintColor={accent}
            colors={[accent]}
          />
        }>
        <BrandBanner brand={brand} photo={brand.heroPhoto} style={styles.hero} imageStyle={styles.heroImage}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroIconBadge}>
              <BrandIcon brand={brand} size={28} />
            </View>
            {menuCount > 0 && (
              <View style={styles.countChip}>
                <Text style={styles.countChipText}>
                  {menuCount} {menuCount === 1 ? 'item' : 'items'}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.heroBottom}>
            <Text style={styles.heroTitle}>{brand.name}</Text>
            <Text style={styles.heroTagline}>{brand.tagline}</Text>
          </View>
        </BrandBanner>

        {brand.announcements.length > 0 && (
          <View style={styles.announcementSection}>
            <Text style={[styles.announcementLabel, { color: tokens.textSecondary }]}>Announcements</Text>
            <AnnouncementCarousel
              items={brand.announcements}
              accentColor={accent}
              ctaLabel="View menu"
              onPressCta={openMenu}
            />
          </View>
        )}

        <View style={styles.popularSection}>
          <View style={styles.popularHeader}>
            <Text style={[styles.popularTitle, { color: tokens.text }]}>Popular picks</Text>
            <Pressable style={styles.seeAllButton} onPress={openMenu} hitSlop={8}>
              <Text style={[styles.seeAllText, { color: accent }]}>See full menu</Text>
              <Ionicons name="arrow-forward" size={14} color={accent} />
            </Pressable>
          </View>

          {isLoading ? (
            <View style={styles.skeletonList}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={[styles.itemRow, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
                  <View style={[styles.itemThumb, { backgroundColor: tokens.border, opacity: 0.45 }]} />
                  <View style={styles.skeletonCol}>
                    <View style={[styles.skeletonLine, { width: '65%', backgroundColor: tokens.border }]} />
                    <View style={[styles.skeletonLineSm, { width: '40%', backgroundColor: tokens.border }]} />
                  </View>
                </View>
              ))}
            </View>
          ) : popularItems.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
                Menu items will appear here once added in the dashboard.
              </Text>
            </View>
          ) : (
            popularItems.map((item) => {
              const inCart = cartItems.find((c) => c.id === item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedItem(item)}
                  style={[styles.itemRow, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
                  {item.image ? (
                    <Image source={item.image} resizeMode="cover" style={styles.itemThumb} />
                  ) : (
                    <View
                      style={[
                        styles.itemThumb,
                        styles.itemThumbFallback,
                        { backgroundColor: hexToRgba(brand.colors.primary, isDark ? 0.2 : 0.1) },
                      ]}>
                      <BrandIcon brand={brand} size={22} color={accent} />
                    </View>
                  )}
                  <View style={styles.itemText}>
                    <Text style={[styles.itemName, { color: tokens.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.itemDescription, { color: tokens.textSecondary }]} numberOfLines={1}>
                      {item.description || item.category}
                    </Text>
                    <Text style={[styles.itemPrice, { color: accent }]}>{formatPrice(item.price)}</Text>
                  </View>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      addItem(item, brandId);
                    }}
                    style={[
                      styles.quickAdd,
                      {
                        backgroundColor: inCart ? brand.colors.primary : hexToRgba(accent, isDark ? 0.2 : 0.12),
                      },
                    ]}
                    hitSlop={6}>
                    {inCart ? (
                      <Text style={styles.quickAddQty}>{inCart.qty}</Text>
                    ) : (
                      <Ionicons name="add" size={18} color={accent} />
                    )}
                  </Pressable>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>

      <ProductDetailModal
        item={selectedItem}
        brand={brand}
        inCartQty={selectedInCart}
        onClose={() => setSelectedItem(null)}
        onAdd={(qty) => {
          if (selectedItem) addItem(selectedItem, brandId, qty);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  hero: {
    margin: 16,
    borderRadius: 24,
    overflow: 'hidden',
    height: 210,
    justifyContent: 'space-between',
    padding: 20,
  },
  heroImage: { borderRadius: 24 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countChip: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  countChipText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  heroBottom: { gap: 4 },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  heroTagline: { color: 'rgba(255,255,255,0.88)', fontSize: 13.5 },
  announcementSection: { marginTop: 4, gap: 8 },
  announcementLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', paddingHorizontal: 16 },
  popularSection: { marginTop: 22, paddingHorizontal: 16, gap: 10 },
  popularHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  popularTitle: { fontSize: 17, fontWeight: '800' },
  seeAllButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { fontSize: 13, fontWeight: '700' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  itemThumb: { width: 52, height: 52, borderRadius: 13 },
  itemThumbFallback: { alignItems: 'center', justifyContent: 'center' },
  itemText: { flex: 1, gap: 2 },
  itemName: { fontSize: 15, fontWeight: '700' },
  itemDescription: { fontSize: 12 },
  itemPrice: { fontSize: 13.5, fontWeight: '800', marginTop: 2 },
  quickAdd: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  quickAddQty: { color: '#fff', fontSize: 13, fontWeight: '800' },
  skeletonList: { gap: 10 },
  skeletonCol: { flex: 1, gap: 8 },
  skeletonLine: { height: 13, borderRadius: 6, opacity: 0.45 },
  skeletonLineSm: { height: 10, borderRadius: 5, opacity: 0.35 },
  emptyCard: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
