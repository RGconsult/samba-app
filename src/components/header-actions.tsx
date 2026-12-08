import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import { useAppData } from '@/context/app-data-context';
import { useAppTheme } from '@/context/theme-context';
import { ionicon } from '@/lib/api';
import { accentForTheme, hexToRgba } from '@/utils/color';

export function HeaderActions({ tintColor = '#1a1a1a' }: { tintColor?: string }) {
  const router = useRouter();
  const { brands, refresh, isRefreshing } = useAppData();
  const { isDark, toggleTheme, tokens } = useAppTheme();
  const [open, setOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);

  const feed = useMemo(
    () =>
      brands.flatMap((brand) =>
        brand.announcements.map((a) => ({
          ...a,
          brand,
        })),
      ),
    [brands],
  );

  const hasUnread = feed.length > seenCount;

  const openNotifications = () => {
    setSeenCount(feed.length);
    setOpen(true);
  };

  return (
    <>
      <View style={styles.row}>
        <Pressable hitSlop={10} style={styles.iconButton} onPress={openNotifications}>
          <Ionicons name="notifications-outline" size={23} color={tintColor} />
          {hasUnread && <View style={styles.dot} />}
        </Pressable>
        <Pressable hitSlop={10} style={styles.iconButton} onPress={toggleTheme}>
          <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={23} color={tintColor} />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: tokens.surface }]}>
            <View style={[styles.sheetHeader, { borderBottomColor: tokens.border }]}>
              <View>
                <Text style={[styles.sheetTitle, { color: tokens.text }]}>Promos &amp; Updates</Text>
                <Text style={[styles.sheetSubtitle, { color: tokens.textSecondary }]}>
                  Live offers across all Samba shops
                </Text>
              </View>
              <View style={styles.sheetActions}>
                <Pressable
                  onPress={refresh}
                  disabled={isRefreshing}
                  hitSlop={8}
                  style={[styles.iconPill, { backgroundColor: tokens.background, borderColor: tokens.border }]}>
                  {isRefreshing ? (
                    <ActivityIndicator size="small" color={tokens.textSecondary} />
                  ) : (
                    <Ionicons name="refresh" size={18} color={tokens.text} />
                  )}
                </Pressable>
                <Pressable
                  onPress={() => setOpen(false)}
                  hitSlop={8}
                  style={[styles.iconPill, { backgroundColor: tokens.background, borderColor: tokens.border }]}>
                  <Ionicons name="close" size={18} color={tokens.text} />
                </Pressable>
              </View>
            </View>

            <ScrollView contentContainerStyle={styles.feedList} showsVerticalScrollIndicator={false}>
              {feed.length === 0 ? (
                <View style={styles.empty}>
                  <Ionicons name="notifications-off-outline" size={36} color={tokens.border} />
                  <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
                    No active announcements right now.
                  </Text>
                </View>
              ) : (
                feed.map((entry) => {
                  const accent = accentForTheme(entry.brand.colors.primary, isDark);
                  return (
                    <Pressable
                      key={entry.id}
                      style={[
                        styles.card,
                        { backgroundColor: tokens.background, borderColor: tokens.border },
                      ]}
                      onPress={() => {
                        setOpen(false);
                        router.push({ pathname: '/[shop]/menu', params: { shop: entry.brand.id } });
                      }}>
                      <View style={[styles.cardIcon, { backgroundColor: hexToRgba(accent, isDark ? 0.2 : 0.12) }]}>
                        <Ionicons name={ionicon(entry.icon, 'megaphone-outline')} size={20} color={accent} />
                      </View>
                      <View style={styles.cardBody}>
                        <View style={styles.shopTag}>
                          <BrandIcon brand={entry.brand} size={12} color={accent} />
                          <Text style={[styles.shopTagText, { color: accent }]}>{entry.brand.name}</Text>
                        </View>
                        <Text style={[styles.cardTitle, { color: tokens.text }]}>{entry.title}</Text>
                        <Text style={[styles.cardMessage, { color: tokens.textSecondary }]}>{entry.message}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={tokens.textSecondary} />
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingRight: 8 },
  iconButton: { padding: 7 },
  dot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E23A36',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  modalRoot: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  backdrop: { flex: 1 },
  sheet: { borderTopLeftRadius: 26, borderTopRightRadius: 26, maxHeight: '80%' },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800' },
  sheetSubtitle: { fontSize: 12.5, marginTop: 2 },
  sheetActions: { flexDirection: 'row', gap: 8 },
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedList: { padding: 16, gap: 10, paddingBottom: 32 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 36, gap: 10 },
  emptyText: { fontSize: 14 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
  cardIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, gap: 3 },
  shopTag: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shopTagText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  cardTitle: { fontSize: 14.5, fontWeight: '700' },
  cardMessage: { fontSize: 12.5, lineHeight: 17 },
});
