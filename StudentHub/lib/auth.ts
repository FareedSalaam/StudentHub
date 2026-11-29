import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { DEMO_SESSION } from './demo';

const TOKEN_KEY = 'studenthub_canvas_token';

let webToken: string | null = null;
let demoMode = false;

type AuthListener = (token: string | null) => void;

const listeners = new Set<AuthListener>();

function notifyListeners(token: string | null) {
  listeners.forEach((listener) => listener(token));
}

export function subscribeAuth(listener: AuthListener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export async function startDemo() {
  demoMode = true;
  notifyListeners(DEMO_SESSION);
}

export function isDemoMode(): boolean {
  return demoMode;
}

export async function saveToken(token: string) {
  const cleanToken = token.trim();

  if (!cleanToken || cleanToken === DEMO_SESSION) {
    throw new Error('Invalid access token.');
  }

  if (Platform.OS === 'web') {
    webToken = cleanToken;
  } else {
    await SecureStore.setItemAsync(
      TOKEN_KEY,
      cleanToken
    );
  }

  demoMode = false;
  notifyListeners(cleanToken);
}

export async function getToken(): Promise<string | null> {
  if (demoMode) {
    return DEMO_SESSION;
  }

  if (Platform.OS === 'web') {
    return webToken;
  }

  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  if (!demoMode) {
    if (Platform.OS === 'web') {
      webToken = null;
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  }

  demoMode = false;
  notifyListeners(null);
}

export const deleteToken = clearToken;