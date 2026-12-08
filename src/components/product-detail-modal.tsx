import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import type { Brand } from '@/context/app-data-context';
import { useAppTheme } from '@/context/theme-context';
import type { MenuItem } from '@/lib/catalog';
import { accentForTheme, hexToRgba } from '@/utils/color';

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

/**
 * Rich bottom-sheet product preview shown when a customer taps a menu item or
 * popular pick. Lets them read the full description, pick a quantity, and add
 * directly to the shared cart.
 */
export function ProductDetailModal({
  item,
  brand,
  inCartQty,
  onClose,
  onAdd,
}: {
  item: MenuItem | null;
  brand: Brand;
  inCartQty: number;
  onClose: () => void;
  onAdd: (quantity: number) => void;
}) {
  const { tokens, isDark } = useAppTheme();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (item) setQty(1);
  }, [item]);

  if (!item) return null;

  const accent = accentForTheme(brand.colors.primary, isDark);

  const handleAdd = () => {
    onAdd(qty);
    onClose();
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: tokens.surface }]}>
          <View style={styles.imageWrap}>
            {item.image ? (
              <Image source={item.image} resizeMode="cover" style={styles.image} />
            ) : (
              <View style={[styles.imageFallback, { backgroundColor: hexToRgba(brand.colors.primary, 0.14) }]}>
                <BrandIcon brand={brand} size={52} color={accent} />
              </View>
            )}
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={20} color="#fff" />
            </Pressable>
            {inCartQty > 0 && (
              <View style={[styles.inCartBadge, { backgroundColor: brand.colors.primary }]}>
                <Ionicons name="cart" size={12} color="#fff" />
                <Text style={styles.inCartBadgeText}>{inCartQty} in cart</Text>
              </View>
            )}
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.metaRow}>
              <View style={[styles.pill, { backgroundColor: hexToRgba(accent, isDark ? 0.18 : 0.12) }]}>
                <BrandIcon brand={brand} size={13} color={accent} />
                <Text style={[styles.pillText, { color: accent }]}>{brand.shortName}</Text>
              </View>
              <View style={[styles.pill, { backgroundColor: tokens.background, borderColor: tokens.border, borderWidth: 1 }]}>
                <Text style={[styles.pillText, { color: tokens.textSecondary }]}>{item.category}</Text>
              </View>
              {item.unit && item.unit !== 'pcs' ? (
                <View style={[styles.pill, { backgroundColor: tokens.background, borderColor: tokens.border, borderWidth: 1 }]}>
                  <Text style={[styles.pillText, { color: tokens.textSecondary }]}>per {item.unit}</Text>
                </View>
              ) : null}
            </View>

            <Text style={[styles.title, { color: tokens.text }]}>{item.name}</Text>
            <Text style={[styles.price, { color: accent }]}>{formatPrice(item.price)}</Text>
            {item.description ? (
              <Text style={[styles.description, { color: tokens.textSecondary }]}>{item.description}</Text>
            ) : null}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: tokens.border }]}>
            <View style={[styles.stepper, { borderColor: tokens.border, backgroundColor: tokens.background }]}>
              <Pressable
                onPress={() => setQty((q) => Math.max(1, q - 1))}
                style={styles.stepBtn}
                hitSlop={8}>
                <Ionicons name="remove" size={18} color={qty <= 1 ? tokens.border : tokens.text} />
              </Pressable>
              <Text style={[styles.qtyText, { color: tokens.text }]}>{qty}</Text>
              <Pressable onPress={() => setQty((q) => q + 1)} style={styles.stepBtn} hitSlop={8}>
                <Ionicons name="add" size={18} color={tokens.text} />
              </Pressable>
            </View>

            <Pressable style={[styles.addBtn, { backgroundColor: brand.colors.primary }]} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Add · {formatPrice(item.price * qty)}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  backdrop: { flex: 1 },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', maxHeight: '86%' },
  imageWrap: { width: '100%', height: 220, position: 'relative' },
  image: { width: '100%', height: '100%' },
  imageFallback: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inCartBadge: {
    position: 'absolute',
    bottom: 14,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  inCartBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  body: { padding: 20, gap: 10 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  price: { fontSize: 18, fontWeight: '800' },
  description: { fontSize: 14, lineHeight: 21, marginTop: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 6,
    height: 46,
    gap: 8,
  },
  stepBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 16, fontWeight: '800', minWidth: 20, textAlign: 'center' },
  addBtn: { flex: 1, height: 46, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
