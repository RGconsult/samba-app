import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { Announcement } from '@/constants/announcements';
import { useAppTheme } from '@/context/theme-context';
import { hexToRgba } from '@/utils/color';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_MARGIN = 16;
const CARD_GAP = 14;
const CARD_WIDTH = SCREEN_WIDTH - CARD_MARGIN * 2 - 24;
const SNAP_INTERVAL = CARD_WIDTH + CARD_GAP;
const AUTOPLAY_MS = 4500;

/**
 * Auto-sliding announcements/promotions banner — replaces the old single
 * static "Order Online" promo banner so multiple promos, new-item call-outs,
 * and other things the client should see can rotate through the same slot.
 * Each card carries its own CTA to wherever it's relevant (the section's menu).
 */
export function AnnouncementCarousel({
  items,
  accentColor,
  ctaLabel,
  onPressCta,
}: {
  items: Announcement[];
  accentColor: string;
  ctaLabel: string;
  onPressCta: () => void;
}) {
  const { tokens, isDark } = useAppTheme();
  const listRef = useRef<FlatList<Announcement>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback((index: number) => {
    listRef.current?.scrollToOffset({ offset: index * SNAP_INTERVAL, animated: true });
  }, []);

  const startAutoplay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (items.length <= 1) return;
    timerRef.current = setInterval(() => {
      goTo((indexRef.current + 1) % items.length);
    }, AUTOPLAY_MS);
  }, [goTo, items.length]);

  useEffect(() => {
    startAutoplay();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startAutoplay]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SNAP_INTERVAL);
    indexRef.current = index;
    setActiveIndex(index);
  };

  return (
    <View>
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={SNAP_INTERVAL}
        contentContainerStyle={{ paddingHorizontal: CARD_MARGIN }}
        ItemSeparatorComponent={() => <View style={{ width: CARD_GAP }} />}
        onScrollBeginDrag={() => timerRef.current && clearInterval(timerRef.current)}
        onMomentumScrollEnd={(e) => {
          handleScroll(e);
          startAutoplay();
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              {
                width: CARD_WIDTH,
                backgroundColor: hexToRgba(accentColor, isDark ? 0.14 : 0.08),
                borderColor: hexToRgba(accentColor, 0.3),
                shadowColor: accentColor,
              },
            ]}>
            <View style={styles.headerRow}>
              <View style={[styles.iconWrap, { backgroundColor: accentColor }]}>
                <Ionicons name={item.icon} size={22} color="#fff" />
              </View>
              <View style={styles.textCol}>
                <Text style={[styles.title, { color: tokens.text }]} numberOfLines={2}>
                  {item.title}
                </Text>
              </View>
            </View>
            <Text style={[styles.message, { color: tokens.textSecondary }]} numberOfLines={3}>
              {item.message}
            </Text>
            <Pressable style={[styles.cta, { backgroundColor: accentColor }]} onPress={onPressCta} hitSlop={6}>
              <Text style={styles.ctaText}>{ctaLabel}</Text>
              <Ionicons name="arrow-forward" size={14} color="#fff" />
            </Pressable>
          </View>
        )}
      />
      {items.length > 1 && (
        <View style={styles.dots}>
          {items.map((item, i) => (
            <Pressable key={item.id} onPress={() => goTo(i)} hitSlop={8}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: hexToRgba(accentColor, 0.25) },
                  i === activeIndex && { backgroundColor: accentColor, width: 18 },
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
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 10,
    ...Platform.select({
      ios: { shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 3 },
      default: {},
    }),
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  textCol: { flex: 1 },
  title: { fontSize: 15.5, fontWeight: '800', lineHeight: 20 },
  message: { fontSize: 12.5, lineHeight: 17 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 10,
    marginTop: 2,
  },
  ctaText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
