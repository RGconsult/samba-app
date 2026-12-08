import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import { ProductDetailModal } from '@/components/product-detail-modal';
import { useBrand, type Brand } from '@/context/app-data-context';
import { useCart } from '@/context/cart-context';
import { useAppTheme } from '@/context/theme-context';
import { useMenu, type MenuItem } from '@/lib/catalog';
import { accentForTheme, hexToRgba } from '@/utils/color';

const CONTAINER_PADDING = 16;
const CARD_GAP = 12;

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

export function BrandMenuScreen({ brandId }: { brandId: string }) {
  const brand = useBrand(brandId);
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { items = [], error, isLoading, isRefreshing, reload } = useMenu(brandId);
  const { items: cartItems, addItem, incrementItem, decrementItem, totalCount, totalPrice } = useCart();
  const { tokens, isDark } = useAppTheme();

  const [activeCategory, setActiveCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    setActiveCategory('All');
    setQuery('');
    setSelectedItem(null);
  }, [brandId]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const categories = useMemo(() => ['All', ...categoryCounts.keys()], [categoryCounts]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (!needle) return true;
      return (
        item.name.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
      );
    });
  }, [items, activeCategory, query]);

  if (!brand) return null;

  const accent = accentForTheme(brand.colors.primary, isDark);
  const numColumns = screenWidth >= 720 ? 3 : 2;
  const cardWidth = Math.floor((screenWidth - CONTAINER_PADDING * 2 - CARD_GAP * (numColumns - 1)) / numColumns);
  const cardImageHeight = Math.round(cardWidth * 0.78);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: tokens.background }]}>
        <View style={[styles.searchSkeleton, { backgroundColor: tokens.surface, borderColor: tokens.border }]} />
        <View style={styles.skeletonGrid}>
          {Array.from({ length: numColumns * 3 }).map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.skeletonCard,
                { width: cardWidth, backgroundColor: tokens.surface, borderColor: tokens.border },
              ]}>
              <View style={[styles.skeletonThumb, { height: cardImageHeight, backgroundColor: tokens.border }]} />
              <View style={styles.skeletonLines}>
                <View style={[styles.skeletonLine, { width: '75%', backgroundColor: tokens.border }]} />
                <View style={[styles.skeletonLineSmall, { width: '50%', backgroundColor: tokens.border }]} />
                <View style={[styles.skeletonPill, { backgroundColor: tokens.border }]} />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: tokens.background }]}>
        <View style={[styles.emptyIconWrap, { backgroundColor: hexToRgba(accent, isDark ? 0.18 : 0.1) }]}>
          <Ionicons name={error ? 'cloud-offline-outline' : 'restaurant-outline'} size={34} color={accent} />
        </View>
        <Text style={[styles.emptyTitle, { color: tokens.text }]}>
          {error ? "Couldn't load the menu" : 'Menu coming soon'}
        </Text>
        <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
          {error ? error : `New items for ${brand.name} will appear here as soon as they're priced.`}
        </Text>
        <Pressable style={[styles.retryButton, { backgroundColor: brand.colors.primary }]} onPress={reload}>
          <Ionicons name="refresh" size={15} color="#fff" />
          <Text style={styles.addButtonText}>{error ? 'Try again' : 'Refresh'}</Text>
        </Pressable>
      </View>
    );
  }

  const selectedInCart = selectedItem ? cartItems.find((c) => c.id === selectedItem.id)?.qty ?? 0 : 0;

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Ionicons name="search-outline" size={18} color={tokens.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={`Search ${brand.shortName.toLowerCase()} menu…`}
            placeholderTextColor={tokens.textSecondary}
            style={[styles.searchInput, { color: tokens.text }]}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={tokens.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      {categories.length > 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryBar}
          style={[styles.categoryBarWrap, { borderBottomColor: tokens.border }]}>
          {categories.map((category) => {
            const isActive = category === activeCategory;
            const count = category === 'All' ? items.length : categoryCounts.get(category) ?? 0;
            return (
              <Pressable
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[
                  styles.categoryPill,
                  { borderColor: tokens.border, backgroundColor: tokens.surface },
                  isActive && { backgroundColor: brand.colors.primary, borderColor: brand.colors.primary },
                ]}>
                <Text
                  style={[styles.categoryPillText, { color: isActive ? '#fff' : tokens.text }]}
                  numberOfLines={1}>
                  {category}
                </Text>
                <Text
                  style={[
                    styles.categoryCount,
                    { color: isActive ? 'rgba(255,255,255,0.85)' : tokens.textSecondary },
                  ]}>
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {error && (
        <Pressable
          onPress={reload}
          style={[styles.staleBanner, { backgroundColor: hexToRgba('#D9720A', isDark ? 0.2 : 0.12) }]}>
          <Ionicons name="cloud-offline-outline" size={15} color="#D9720A" />
          <Text style={[styles.staleText, { color: isDark ? '#F5C17A' : '#8A4600' }]} numberOfLines={1}>
            Showing cached menu · Tap to retry
          </Text>
        </Pressable>
      )}

      <FlatList
        key={numColumns}
        contentContainerStyle={[styles.grid, totalCount > 0 && styles.gridWithCartBar]}
        columnWrapperStyle={styles.gridRow}
        data={filteredItems}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={reload} tintColor={accent} colors={[accent]} />
        }
        ListEmptyComponent={
          <View style={styles.noMatches}>
            <Ionicons name="search-outline" size={34} color={tokens.border} />
            <Text style={[styles.emptyTitle, { color: tokens.text }]}>No matching items</Text>
            <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
              Try a different keyword or switch back to All.
            </Text>
            <Pressable
              style={[styles.clearFilterBtn, { borderColor: accent }]}
              onPress={() => {
                setQuery('');
                setActiveCategory('All');
              }}>
              <Text style={[styles.clearFilterText, { color: accent }]}>Reset filters</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const inCart = cartItems.find((c) => c.id === item.id);
          return (
            <ProductCard
              item={item}
              brand={brand}
              inCart={inCart}
              accent={accent}
              cardWidth={cardWidth}
              cardImageHeight={cardImageHeight}
              tokens={tokens}
              isDark={isDark}
              onPress={() => setSelectedItem(item)}
              onAdd={() => addItem(item, brandId)}
              onIncrement={() => incrementItem(item.id)}
              onDecrement={() => decrementItem(item.id)}
            />
          );
        }}
      />

      {totalCount > 0 && (
        <View style={styles.floatingBarWrap} pointerEvents="box-none">
          <Pressable
            style={[styles.floatingBar, { backgroundColor: brand.colors.primary }]}
            onPress={() => router.navigate({ pathname: '/[shop]/cart', params: { shop: brandId } })}>
            <View style={styles.floatingBarLeft}>
              <View style={styles.floatingBadge}>
                <Text style={[styles.floatingBadgeText, { color: brand.colors.primary }]}>{totalCount}</Text>
              </View>
              <Text style={styles.floatingLabel}>View cart</Text>
            </View>
            <Text style={styles.floatingPrice}>{formatPrice(totalPrice)}</Text>
          </Pressable>
        </View>
      )}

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

function ProductCard({
  item,
  brand,
  inCart,
  accent,
  cardWidth,
  cardImageHeight,
  tokens,
  isDark,
  onPress,
  onAdd,
  onIncrement,
  onDecrement,
}: {
  item: MenuItem;
  brand: Brand;
  inCart: { qty: number } | undefined;
  accent: string;
  cardWidth: number;
  cardImageHeight: number;
  tokens: ReturnType<typeof useAppTheme>['tokens'];
  isDark: boolean;
  onPress: () => void;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: tokens.surface, borderColor: tokens.border, width: cardWidth },
      ]}>
      {item.image ? (
        <Image source={item.image} resizeMode="cover" style={{ width: cardWidth, height: cardImageHeight }} />
      ) : (
        <View
          style={[
            styles.imageFallback,
            {
              width: cardWidth,
              height: cardImageHeight,
              backgroundColor: hexToRgba(brand.colors.primary, isDark ? 0.18 : 0.1),
            },
          ]}>
          <BrandIcon brand={brand} size={32} color={accent} />
        </View>
      )}

      <View style={styles.cardBody}>
        <Text style={[styles.name, { color: tokens.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.description, { color: tokens.textSecondary }]} numberOfLines={2}>
          {item.description || item.category}
        </Text>
        <Text style={[styles.price, { color: accent }]}>{formatPrice(item.price)}</Text>

        {inCart ? (
          <View style={styles.stepper}>
            <Pressable onPress={onDecrement} style={[styles.stepperBtn, { borderColor: accent }]} hitSlop={8}>
              <Ionicons name="remove" size={16} color={accent} />
            </Pressable>
            <Text style={[styles.qty, { color: tokens.text }]}>{inCart.qty}</Text>
            <Pressable onPress={onIncrement} style={[styles.stepperBtn, { borderColor: accent }]} hitSlop={8}>
              <Ionicons name="add" size={16} color={accent} />
            </Pressable>
          </View>
        ) : (
          <Pressable style={[styles.addButton, { backgroundColor: brand.colors.primary }]} onPress={onAdd}>
            <Ionicons name="add" size={15} color="#fff" />
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28 },
  emptyIconWrap: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptyText: { fontSize: 13.5, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 11,
    paddingHorizontal: 22,
    marginTop: 6,
  },
  searchWrap: { paddingHorizontal: CONTAINER_PADDING, paddingTop: 12, paddingBottom: 8 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14.5, paddingVertical: 0 },
  categoryBarWrap: { flexGrow: 0, flexShrink: 0, height: 52, borderBottomWidth: 1 },
  categoryBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: CONTAINER_PADDING },
  categoryPill: {
    flexDirection: 'row',
    flexShrink: 0,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillText: { fontSize: 13, fontWeight: '700' },
  categoryCount: { fontSize: 11.5, fontWeight: '700' },
  staleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  staleText: { fontSize: 12, fontWeight: '700' },
  grid: { padding: CONTAINER_PADDING, gap: CARD_GAP },
  gridWithCartBar: { paddingBottom: 88 },
  gridRow: { gap: CARD_GAP },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 2 },
      default: {},
    }),
  },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 12, gap: 4, flex: 1, justifyContent: 'space-between' },
  name: { fontSize: 14.5, fontWeight: '700' },
  description: { fontSize: 11.5, lineHeight: 15.5, minHeight: 31 },
  price: { fontSize: 14.5, fontWeight: '800', marginTop: 2 },
  addButton: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 4,
    borderRadius: 999,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 },
  stepperBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: { fontSize: 15, fontWeight: '700', minWidth: 18, textAlign: 'center' },
  noMatches: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 8 },
  clearFilterBtn: {
    marginTop: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  clearFilterText: { fontSize: 13, fontWeight: '700' },
  floatingBarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
  },
  floatingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
      android: { elevation: 6 },
      default: {},
    }),
  },
  floatingBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  floatingBadge: {
    backgroundColor: '#fff',
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBadgeText: { fontSize: 12.5, fontWeight: '800' },
  floatingLabel: { color: '#fff', fontSize: 15, fontWeight: '700' },
  floatingPrice: { color: '#fff', fontSize: 15, fontWeight: '800' },
  searchSkeleton: {
    marginHorizontal: CONTAINER_PADDING,
    marginTop: 12,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    opacity: 0.7,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    padding: CONTAINER_PADDING,
  },
  skeletonCard: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  skeletonThumb: { opacity: 0.45 },
  skeletonLines: { padding: 12, gap: 8 },
  skeletonLine: { height: 13, borderRadius: 6, opacity: 0.5 },
  skeletonLineSmall: { height: 10, borderRadius: 5, opacity: 0.35 },
  skeletonPill: { height: 30, borderRadius: 999, marginTop: 6, opacity: 0.35 },
});
