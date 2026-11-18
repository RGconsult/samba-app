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
    announcements: Announcement[];
  }[];
  fulfillment: FulfillmentOption[];
}

interface AppData {
  app: AppSettings;
  brands: Brand[];
  fulfillment: FulfillmentOption[];
}

const AppDataContext = createContext<(AppData & { brandsById: Map<string, Brand> }) | null>(null);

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
      announcements: s.announcements,
    })),
  };
}

/**
 * Loads the app's shops and settings from the backend before showing anything,
 * since every screen is drawn from them.
 */
export function AppDataProvider({ children }: { children: ReactNode }) {
  const { tokens } = useAppTheme();
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(toAppData(await getJson<AppConfigResponse>(`/api/apps/${APP_ID}`)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reach Samba.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(() => data && { ...data, brandsById: new Map(data.brands.map((b) => [b.id, b])) }, [data]);

  if (!value) {
    return (
      <View style={[styles.gate, { backgroundColor: tokens.background }]}>
        {error ? (
          <>
            <Ionicons name="cloud-offline-outline" size={44} color={tokens.border} />
            <Text style={[styles.gateText, { color: tokens.textSecondary }]}>We couldn&apos;t reach Samba. Check your connection.</Text>
            <Pressable style={[styles.retry, { backgroundColor: tokens.text }]} onPress={load}>
              <Text style={[styles.retryText, { color: tokens.background }]}>Try again</Text>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator color={tokens.textSecondary} />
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
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  gateText: { fontSize: 14, textAlign: 'center' },
  retry: { borderRadius: 999, paddingVertical: 10, paddingHorizontal: 22 },
  retryText: { fontWeight: '700', fontSize: 14 },
});
