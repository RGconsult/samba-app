import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ImageSourcePropType } from 'react-native';

/** The Samba Stock backend, which owns every shop, menu, photo and setting the app shows. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

/** Which app's shops and settings this build shows (see Apps in the dashboard). */
export const APP_ID = 'restaurants';

const REQUEST_TIMEOUT_MS = 12_000;

export async function getJson<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured. Check your .env.local file.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');

    if (!res.ok) {
      if (isJson) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        if (body?.error) throw new Error(body.error);
      }
      throw new Error(`Server returned ${res.status}.`);
    }

    if (!isJson) {
      throw new Error('Backend did not return JSON. Verify EXPO_PUBLIC_API_URL points to samba-stock.');
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Connection timed out. Make sure the Samba backend is running and reachable.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

/** An image served by the backend (paths look like /api/media/<id>). */
export function mediaSource(path: string | null | undefined): ImageSourcePropType | undefined {
  return path && API_URL ? { uri: `${API_URL}${path}` } : undefined;
}

export type IoniconName = keyof typeof Ionicons.glyphMap;

/** Icon names are typed in the dashboard, so guard against typos rather than render a blank. */
export function ionicon(name: string, fallback: IoniconName = 'ellipse-outline'): IoniconName {
  return name in Ionicons.glyphMap ? (name as IoniconName) : fallback;
}

export function isIconName(family: string, name: string): boolean {
  if (family === 'Ionicons') return name in Ionicons.glyphMap;
  if (family === 'MaterialCommunityIcons') return name in MaterialCommunityIcons.glyphMap;
  return false;
}
