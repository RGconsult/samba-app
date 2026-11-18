import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageSourcePropType } from 'react-native';

/** The Samba Stock backend, which owns every shop, menu, photo and setting the app shows. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL;

/** Which app's shops and settings this build shows (see Apps in the dashboard). */
export const APP_ID = 'restaurants';

export async function getJson<T>(path: string): Promise<T> {
  if (!API_URL) throw new Error('EXPO_PUBLIC_API_URL is not set.');
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status}).`);
  return res.json();
}

/** An image served by the backend (paths look like /api/media/<id>). */
export function mediaSource(path: string | null | undefined): ImageSourcePropType | undefined {
  return path ? { uri: `${API_URL}${path}` } : undefined;
}

export type IoniconName = keyof typeof Ionicons.glyphMap;

/** Icon names are typed in the dashboard, so guard against typos rather than render a blank. */
export function ionicon(name: string, fallback: IoniconName = 'ellipse-outline'): IoniconName {
  return name in Ionicons.glyphMap ? (name as IoniconName) : fallback;
}

export function isIconName(family: 'Ionicons' | 'MaterialCommunityIcons', name: string) {
  return name in (family === 'Ionicons' ? Ionicons.glyphMap : MaterialCommunityIcons.glyphMap);
}
