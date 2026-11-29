
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'studenthub_canvas_token';

let webToken: string | null = null;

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

export async function saveToken(token: string) {
  const cleanToken = token.trim();

  if (!cleanToken) {
    throw new Error('Access token cannot be empty.');
  }

  if (Platform.OS === 'web') {
    webToken = cleanToken;
  } else {
    await SecureStore.setItemAsync(
      TOKEN_KEY,
      cleanToken
    );
  }

  notifyListeners(cleanToken);
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webToken;
  }

  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  if (Platform.OS === 'web') {
    webToken = null;
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }

  notifyListeners(null);
}

export const deleteToken = clearToken;
