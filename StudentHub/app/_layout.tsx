
import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import {
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';

import {
  getToken,
  subscribeAuth,
} from '../lib/auth';

export default function RootLayout() {
  const [authenticated, setAuthenticated] =
    useState(false);

  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    let sessionChanged = false;

    const unsubscribe = subscribeAuth((token) => {
      sessionChanged = true;

      if (active) {
        setAuthenticated(Boolean(token));
        setChecking(false);
      }
    });

    getToken()
      .then((token) => {
        if (active && !sessionChanged) {
          setAuthenticated(Boolean(token));
        }
      })
      .catch(() => {
        if (active && !sessionChanged) {
          setAuthenticated(false);
        }
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#3157D5"
        />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!authenticated}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={authenticated}>
        <Stack.Screen name="(drawer)" />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#F5F7FC',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
