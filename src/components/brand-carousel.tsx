import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { BrandBanner } from '@/components/brand-banner';
import { BrandIcon } from '@/components/brand-icon';
import { useAppData, type Brand } from '@/context/app-data-context';
import { useAppTheme } from '@/context/theme-context';

const AUTOPLAY_MS = 4500;

function SlideContent({ brand, onPress }: { brand: Brand; onPress: () => void }) {
  return (
    <View style={styles.cardContent}>
      <View style={styles.topRow}>
        <View style={styles.iconBadge}>
          <BrandIcon brand={brand} size={36} />
        </View>
        {brand.productCount > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {brand.productCount} {brand.productCount === 1 ? 'item' : 'items'}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.bottomBlock}>
        <Text style={styles.brandName}>{brand.name}</Text>
        <Text style={styles.tagline}>{brand.tagline}</Text>
        <Pressable style={styles.cta} onPress={onPress} hitSlop={8}>
          <Text style={[styles.ctaText, { color: brand.colors.primary }]}>Explore menu</Text>
          <Ionicons name="arrow-forward" size={16} color={brand.colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

function Slide({ brand, width, onPress }: { brand: Brand; width: number; onPress: () => void }) {
  return (
    <Pressable style={[styles.slide, { width }]} onPress={onPress}>
      <BrandBanner brand={brand} photo={brand.photo} style={styles.card} imageStyle={styles.cardImage}>
        <SlideContent brand={brand} onPress={onPress} />
      </BrandBanner>
    </Pressable>
  );
}

export function BrandCarousel() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const { brands } = useAppData();
  const { isDark } = useAppTheme();
  const dotColor = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)';
  const dotActiveColor = isDark ? '#ffffff' : '#1a1a1a';
  const listRef = useRef<FlatList<Brand>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback(
    (index: number) => {
      listRef.current?.scrollToOffset({ offset: index * screenWidth, animated: true });
    },
    [screenWidth],
  );

  const startAutoplay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (brands.length <= 1) return;
    timerRef.current = setInterval(() => {
      goTo((indexRef.current + 1) % brands.length);
    }, AUTOPLAY_MS);
  }, [goTo, brands.length]);

  useEffect(() => {
    startAutoplay();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startAutoplay]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (screenWidth <= 0) return;
    const index = Math.max(0, Math.min(brands.length - 1, Math.round(e.nativeEvent.contentOffset.x / screenWidth)));
    indexRef.current = index;
    setActiveIndex(index);
  };

  if (brands.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={listRef}
        data={brands}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        onScrollBeginDrag={() => timerRef.current && clearInterval(timerRef.current)}
        onMomentumScrollEnd={(e) => {
          handleScroll(e);
          startAutoplay();
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <Slide brand={item} width={screenWidth} onPress={() => router.push(item.route)} />
        )}
      />
      {brands.length > 1 && (
        <View style={styles.dots}>
          {brands.map((brand, i) => (
            <Pressable key={brand.id} onPress={() => goTo(i)} hitSlop={8}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: dotColor },
                  i === activeIndex && { backgroundColor: dotActiveColor, width: 22 },
                ]}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  slide: { flex: 1, paddingHorizontal: 20, paddingVertical: 12 },
  card: { flex: 1, borderRadius: 28, overflow: 'hidden' },
  cardImage: { borderRadius: 28 },
  cardContent: { flex: 1, justifyContent: 'space-between', padding: 24 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  countText: { color: '#fff', fontSize: 12.5, fontWeight: '700' },
  bottomBlock: { paddingBottom: 4 },
  brandName: { fontSize: 30, fontWeight: '800', color: '#fff', marginBottom: 6 },
  tagline: { fontSize: 15, color: 'rgba(255,255,255,0.88)', marginBottom: 20 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  ctaText: { fontWeight: '700', fontSize: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
