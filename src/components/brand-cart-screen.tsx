import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { BrandIcon } from '@/components/brand-icon';
import { FulfillmentOptions } from '@/components/fulfillment-options';
import { useAppData, useBrand } from '@/context/app-data-context';
import { useCart } from '@/context/cart-context';
import { useFulfillment } from '@/context/fulfillment-context';
import { useAppTheme, type ThemeTokens } from '@/context/theme-context';
import { ionicon } from '@/lib/api';
import { accentForTheme, hexToRgba } from '@/utils/color';

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  tokens,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad';
  tokens: ThemeTokens;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={tokens.textSecondary}
        keyboardType={keyboardType}
        style={[styles.fieldInput, { color: tokens.text, borderColor: tokens.border, backgroundColor: tokens.background }]}
      />
    </View>
  );
}

export function BrandCartScreen({ brandId }: { brandId: string }) {
  const router = useRouter();
  const brand = useBrand(brandId);
  const { brandsById } = useAppData();
  const { items, incrementItem, decrementItem, removeItem, totalCount, totalPrice, clear } = useCart();
  const { kind, activeOption } = useFulfillment();
  const { tokens, isDark } = useAppTheme();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmationNote, setConfirmationNote] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [partySize, setPartySize] = useState('2');

  if (!brand) return null;

  const accent = accentForTheme(brand.colors.primary, isDark);

  const isDelivery = kind === 'DELIVERY';
  const isPickup = kind === 'PICKUP';
  const isEatIn = kind === 'EAT_IN';

  const isFormValid = isDelivery
    ? address.trim().length > 0 && phone.trim().length > 0
    : isPickup
      ? name.trim().length > 0 && phone.trim().length > 0
      : name.trim().length > 0 && partySize.trim().length > 0;

  const handleConfirm = () => {
    if (!isFormValid) return;

    const detailLines = isDelivery
      ? [`Address: ${address.trim()}`, `Phone: ${phone.trim()}`]
      : isPickup
        ? [`Name: ${name.trim()}`, `Phone: ${phone.trim()}`]
        : [`Name: ${name.trim()}`, `Party size: ${partySize.trim()}`];

    const summary = `${activeOption.confirmation}\n\n${detailLines.join('\n')}\nTotal: ${formatPrice(totalPrice)}`;

    setCheckoutOpen(false);
    if (Platform.OS === 'web') {
      setConfirmationNote(summary);
    } else {
      Alert.alert('Order placed', summary);
    }
    clear();
    setName('');
    setPhone('');
    setAddress('');
    setPartySize('2');
  };

  if (items.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: tokens.background }]}>
        {confirmationNote ? (
          <View style={[styles.confirmCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <View style={[styles.confirmIcon, { backgroundColor: hexToRgba('#0B7A3E', isDark ? 0.22 : 0.12) }]}>
              <Ionicons name="checkmark-circle" size={34} color="#0B7A3E" />
            </View>
            <Text style={[styles.emptyTitle, { color: tokens.text }]}>Order received</Text>
            <Text style={[styles.confirmText, { color: tokens.textSecondary }]}>{confirmationNote}</Text>
            <Pressable
              style={[styles.browseBtn, { backgroundColor: brand.colors.primary }]}
              onPress={() => {
                setConfirmationNote(null);
                router.navigate({ pathname: '/[shop]/menu', params: { shop: brandId } });
              }}>
              <Text style={styles.checkoutText}>Back to menu</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={[styles.emptyIconWrap, { backgroundColor: hexToRgba(accent, isDark ? 0.18 : 0.1) }]}>
              <Ionicons name="cart-outline" size={38} color={accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: tokens.text }]}>Your cart is empty</Text>
            <Text style={[styles.emptyText, { color: tokens.textSecondary }]}>
              Add items from {brand.name} or any other Samba shop — they all travel together in one cart.
            </Text>
            <Pressable
              style={[styles.browseBtn, { backgroundColor: brand.colors.primary }]}
              onPress={() => router.navigate({ pathname: '/[shop]/menu', params: { shop: brandId } })}>
              <Text style={styles.checkoutText}>Browse {brand.shortName} menu</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tokens.background }]}>
      <FlatList
        contentContainerStyle={styles.list}
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Pressable
            onPress={() => setCheckoutOpen(true)}
            style={[styles.fulfillmentBanner, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <View style={[styles.fulfillmentIcon, { backgroundColor: hexToRgba(accent, isDark ? 0.2 : 0.12) }]}>
              <Ionicons name={ionicon(activeOption.icon, 'bag-handle-outline')} size={18} color={accent} />
            </View>
            <View style={styles.fulfillmentCopy}>
              <Text style={[styles.fulfillmentLabel, { color: tokens.text }]}>{activeOption.label}</Text>
              <Text style={[styles.fulfillmentDesc, { color: tokens.textSecondary }]} numberOfLines={1}>
                {activeOption.description}
              </Text>
            </View>
            <Text style={[styles.changeLink, { color: accent }]}>Change</Text>
          </Pressable>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => {
          const itemBrand = brandsById.get(item.brandId);
          const itemPrimary = itemBrand?.colors.primary ?? brand.colors.primary;
          const itemAccent = accentForTheme(itemPrimary, isDark);
          return (
            <View style={[styles.row, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
              <View style={[styles.brandTag, { backgroundColor: itemAccent }]} />
              {item.image ? (
                <Image source={item.image} resizeMode="cover" style={styles.itemThumb} />
              ) : (
                <View
                  style={[
                    styles.itemThumb,
                    styles.itemThumbFallback,
                    { backgroundColor: hexToRgba(itemPrimary, isDark ? 0.2 : 0.12) },
                  ]}>
                  {itemBrand ? (
                    <BrandIcon brand={itemBrand} size={20} color={itemAccent} />
                  ) : (
                    <Ionicons name="fast-food-outline" size={20} color={itemAccent} />
                  )}
                </View>
              )}
              <View style={styles.rowText}>
                <Text style={[styles.itemBrandLabel, { color: itemAccent }]}>
                  {itemBrand?.shortName ?? item.brandId}
                </Text>
                <Text style={[styles.name, { color: tokens.text }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={[styles.price, { color: tokens.textSecondary }]}>
                  {formatPrice(item.price * item.qty)}
                </Text>
              </View>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => decrementItem(item.id)}
                  style={[styles.stepperBtn, { borderColor: tokens.border }]}
                  hitSlop={8}>
                  <Ionicons name="remove" size={16} color={tokens.text} />
                </Pressable>
                <Text style={[styles.qty, { color: tokens.text }]}>{item.qty}</Text>
                <Pressable
                  onPress={() => incrementItem(item.id)}
                  style={[styles.stepperBtn, { borderColor: tokens.border }]}
                  hitSlop={8}>
                  <Ionicons name="add" size={16} color={tokens.text} />
                </Pressable>
              </View>
              <Pressable onPress={() => removeItem(item.id)} hitSlop={8} style={styles.removeBtn}>
                <Ionicons name="trash-outline" size={18} color="#d94444" />
              </Pressable>
            </View>
          );
        }}
      />

      <View style={[styles.footer, { backgroundColor: tokens.surface, borderTopColor: tokens.border }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: tokens.textSecondary }]}>
            Total ({totalCount} {totalCount === 1 ? 'item' : 'items'})
          </Text>
          <Text style={[styles.totalValue, { color: tokens.text }]}>{formatPrice(totalPrice)}</Text>
        </View>
        <Pressable
          style={[styles.checkoutButton, { backgroundColor: brand.colors.primary }]}
          onPress={() => setCheckoutOpen(true)}>
          <Text style={styles.checkoutText}>Continue to checkout</Text>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </Pressable>
      </View>

      <Modal visible={checkoutOpen} transparent animationType="slide" onRequestClose={() => setCheckoutOpen(false)}>
        <KeyboardAvoidingView style={styles.modalRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.backdrop} onPress={() => setCheckoutOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: tokens.surface }]}>
            <ScrollView contentContainerStyle={styles.sheetScroll} keyboardShouldPersistTaps="handled">
              <View style={styles.sheetHeader}>
                <Text style={[styles.sheetTitle, { color: tokens.text }]}>How would you like this order?</Text>
                <Pressable onPress={() => setCheckoutOpen(false)} hitSlop={10}>
                  <Ionicons name="close" size={22} color={tokens.textSecondary} />
                </Pressable>
              </View>

              <FulfillmentOptions accentColor={brand.colors.primary} inset={false} />

              <View style={styles.formSection}>
                {isDelivery && (
                  <>
                    <FormField
                      label="Delivery address"
                      value={address}
                      onChangeText={setAddress}
                      placeholder="Street, house no., area"
                      tokens={tokens}
                    />
                    <FormField
                      label="Phone number"
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="07xx xxx xxx"
                      keyboardType="phone-pad"
                      tokens={tokens}
                    />
                  </>
                )}
                {isPickup && (
                  <>
                    <FormField
                      label="Name for pickup"
                      value={name}
                      onChangeText={setName}
                      placeholder="Your name"
                      tokens={tokens}
                    />
                    <FormField
                      label="Phone number"
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="07xx xxx xxx"
                      keyboardType="phone-pad"
                      tokens={tokens}
                    />
                  </>
                )}
                {isEatIn && (
                  <>
                    <FormField
                      label="Name for the table"
                      value={name}
                      onChangeText={setName}
                      placeholder="Your name"
                      tokens={tokens}
                    />
                    <FormField
                      label="Party size"
                      value={partySize}
                      onChangeText={setPartySize}
                      placeholder="2"
                      keyboardType="number-pad"
                      tokens={tokens}
                    />
                  </>
                )}
              </View>
            </ScrollView>

            <View style={[styles.sheetFooter, { borderTopColor: tokens.border }]}>
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: tokens.textSecondary }]}>Total</Text>
                <Text style={[styles.totalValue, { color: tokens.text }]}>{formatPrice(totalPrice)}</Text>
              </View>
              <Pressable
                disabled={!isFormValid}
                style={[
                  styles.checkoutButton,
                  { backgroundColor: brand.colors.primary },
                  !isFormValid && styles.checkoutButtonDisabled,
                ]}
                onPress={handleConfirm}>
                <Text style={styles.checkoutText}>Confirm order · {activeOption.label}</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 28 },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  emptyText: { fontSize: 13.5, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
  browseBtn: { marginTop: 8, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 999 },
  confirmCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  confirmIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  list: { padding: 16 },
  separator: { height: 10 },
  fulfillmentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  fulfillmentIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fulfillmentCopy: { flex: 1, gap: 2 },
  fulfillmentLabel: { fontSize: 14, fontWeight: '700' },
  fulfillmentDesc: { fontSize: 12 },
  changeLink: { fontSize: 13, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 11,
  },
  brandTag: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  itemThumb: { width: 48, height: 48, borderRadius: 12 },
  itemThumbFallback: { alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 2 },
  itemBrandLabel: { fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: 14.5, fontWeight: '700' },
  price: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: { fontSize: 14, fontWeight: '700', minWidth: 16, textAlign: 'center' },
  removeBtn: { paddingLeft: 2 },
  footer: { padding: 16, borderTopWidth: 1, gap: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 14.5 },
  totalValue: { fontSize: 19, fontWeight: '800' },
  checkoutButton: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonDisabled: { opacity: 0.4 },
  checkoutText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  backdrop: { flex: 1 },
  modalRoot: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '88%',
  },
  sheetScroll: { padding: 20, paddingBottom: 8, gap: 4 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sheetTitle: { fontSize: 18, fontWeight: '800', flex: 1, paddingRight: 12 },
  formSection: { gap: 14, marginTop: 18 },
  fieldWrap: { gap: 6 },
  fieldLabel: { fontSize: 11.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  fieldInput: {
    borderWidth: 1.5,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  sheetFooter: {
    borderTopWidth: 1,
    padding: 20,
    gap: 12,
  },
});
