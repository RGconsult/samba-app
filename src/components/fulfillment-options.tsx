import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useFulfillment } from '@/context/fulfillment-context';
import { useAppTheme } from '@/context/theme-context';
import { ionicon } from '@/lib/api';

/**
 * Live Delivery / Pickup / Eat-in picker driven by the app's database options.
 * Writes directly to the shared fulfillment context.
 */
export function FulfillmentOptions({ accentColor, inset = true }: { accentColor: string; inset?: boolean }) {
  const { kind, setKind, options, activeOption } = useFulfillment();
  const { tokens } = useAppTheme();

  return (
    <View>
      <View style={[styles.row, inset && styles.rowInset]}>
        {options.map((option) => {
          const isActive = option.kind === kind;
          return (
            <Pressable
              key={option.kind}
              onPress={() => setKind(option.kind)}
              style={[
                styles.option,
                { borderColor: tokens.border, backgroundColor: tokens.background },
                isActive && { backgroundColor: accentColor, borderColor: accentColor },
              ]}>
              <Ionicons
                name={ionicon(option.icon, 'bag-handle-outline')}
                size={18}
                color={isActive ? '#fff' : tokens.textSecondary}
              />
              <Text style={[styles.label, { color: tokens.text }, isActive && styles.labelActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.info, { color: accentColor }, inset && styles.infoInset]}>{activeOption.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  rowInset: { paddingHorizontal: 20, paddingTop: 16 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  label: { fontSize: 13, fontWeight: '700' },
  labelActive: { color: '#fff' },
  info: { fontSize: 12.5, fontWeight: '600', lineHeight: 18, paddingTop: 10 },
  infoInset: { paddingHorizontal: 20 },
});
