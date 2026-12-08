import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, type ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/context/theme-context';
import { APP_ID, getJson, mediaSource } from '@/lib/api';

export interface Announcement {
  id: string;
  /** Ionicons name, as typed in the dashboard. */
  icon: string;
  title: string;
  message: string;
}

/** A shop (Samba Pizza, Samba Chicken, …), managed under Shops in the dashboard. */
export interface Brand {
  /** The shop's link name, e.g. "pizza"; also its route. */
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  route: Href;
  iconFamily: 'Ionicons' | 'MaterialCommunityIcons';
  iconName: string;
  colors: {
    primary: string;
    secondary: string;
    gradient: [string, string];
  };
  /** Background photo for this shop's card on the landing slider. */
  photo?: ImageSourcePropType;
  /** Background photo for the hero banner on this shop's own home screen. */
  heroPhoto?: ImageSourcePropType;
  /** Real logo artwork shown in the header; falls back to a placeholder mark when absent. */
  logo?: ImageSourcePropType;
  /** Light-ink variant of the logo for dark mode. */
  logoDark?: ImageSourcePropType;
  /** width / height of `logo`, used to size it without distorting it. */
  logoAspectRatio: number;
  /** Number of priced menu items currently live for this shop. */
  productCount: number;
  announcements: Announcement[];
}

export type FulfillmentKind = 'DELIVERY' | 'PICKUP' | 'EAT_IN';

/** A way to receive an order; `kind` decides what checkout asks for. */
export interface FulfillmentOption {
  kind: FulfillmentKind;
  label: string;
  icon: string;
  /** Shown as the active caption in the checkout picker. */
  description: string;
  /** Shown in the order-placed confirmation once checkout is complete. */
  confirmation: string;
}

export interface AppSettings {
  name: string;
  /** Script wordmark in the landing header, e.g. "Samba". */
  wordmark: string;
  locationLabel: string | null;
}

interface AppConfigResponse {
  app: AppSettings;
  shops: {
    slug: string;
    name: string;
    shortName: string;
    tagline: string;
    colors: Brand['colors'];
    iconFamily: Brand['iconFamily'];
    iconName: string;
    photoUrl: string | null;
    heroPhotoUrl: string | null;
    logoUrl: string | null;
    logoDarkUrl: string | null;
    logoAspectRatio: number;
    productCount?: number;
    announcements: Announcement[];
  }[];
  fulfillment: FulfillmentOption[];
}

interface AppData {
  app: AppSettings;
  brands: Brand[];
  fulfillment: FulfillmentOption[];
}

interface AppDataContextValue extends AppData {
  brandsById: Map<string, Brand>;
  isRefreshing: boolean;
  refresh: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

function toAppData(data: AppConfigResponse): AppData {
  return {
    app: data.app,
    fulfillment: data.fulfillment,
    brands: data.shops.map((s) => ({
      id: s.slug,
      name: s.name,
      shortName: s.shortName,
      tagline: s.tagline,
      route: `/${s.slug}` as Href,
      iconFamily: s.iconFamily,
      iconName: s.iconName,
      colors: s.colors,
      photo: mediaSource(s.photoUrl),
      heroPhoto: mediaSource(s.heroPhotoUrl),
      logo: mediaSource(s.logoUrl),
      logoDark: mediaSource(s.logoDarkUrl),
      logoAspectRatio: s.logoAspectRatio,
      productCount: s.productCount ?? 0,
      announcements: s.announcements,
    })),
  };
}

/**
 * Loads the app's shops and settings from the backend before showing anything,
 * since every screen is drawn from them. Supports live refresh without unmounting UI.
 */
export function AppDataProvider({ children }: { children: ReactNode }) {
  const { tokens, isDark } = useAppTheme();
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    setError(null);
    if (isRefresh) setIsRefreshing(true);
    try {
      const fresh = toAppData(await getJson<AppConfigResponse>(`/api/apps/${APP_ID}`));
      setData(fresh);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reach Samba.');
    } finally {
      if (isRefresh) setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  const value = useMemo<AppDataContextValue | null>(
    () =>
      data
        ? {
            ...data,
            brandsById: new Map(data.brands.map((b) => [b.id, b])),
            isRefreshing,
            refresh,
          }
        : null,
    [data, isRefreshing, refresh],
  );

  if (!value) {
    const wordmarkColor = isDark ? '#F5ECDD' : '#2B2420';
    return (
      <View style={[styles.gate, { backgroundColor: tokens.background }]}>
        <Text style={[styles.gateWordmark, { color: wordmarkColor }]}>Samba</Text>
        {error ? (
          <View style={[styles.errorCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
            <View style={[styles.errorIconWrap, { backgroundColor: isDark ? 'rgba(226,58,54,0.16)' : 'rgba(210,35,42,0.1)' }]}>
              <Ionicons name="cloud-offline-outline" size={28} color="#D2232A" />
            </View>
            <Text style={[styles.gateTitle, { color: tokens.text }]}>Couldn&apos;t connect to Samba</Text>
            <Text style={[styles.gateText, { color: tokens.textSecondary }]}>{error}</Text>
            <Pressable style={[styles.retry, { backgroundColor: '#D2232A' }]} onPress={() => load(false)}>
              <Ionicons name="refresh" size={16} color="#fff" />
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color="#D2232A" />
            <Text style={[styles.gateText, { color: tokens.textSecondary }]}>Loading shops &amp; live menus…</Text>
          </View>
        )}
      </View>
    );
  }

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within an AppDataProvider');
  return ctx;
}

/** A shop by its link name; undefined if it was removed or hidden in the dashboard. */
export function useBrand(brandId: string): Brand | undefined {
  return useAppData().brandsById.get(brandId);
}

const styles = StyleSheet.create({
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24 },
  gateWordmark: { fontFamily: 'KaushanScript_400Regular', fontSize: 44 },
  loadingWrap: { alignItems: 'center', gap: 10 },
  errorCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  errorIconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  gateTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },
  gateText: { fontSize: 13.5, textAlign: 'center', lineHeight: 19 },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 11,
    paddingHorizontal: 24,
    marginTop: 6,
  },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
