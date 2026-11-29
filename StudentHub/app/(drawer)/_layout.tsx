
import React, { useEffect, useState } from 'react';
import { Drawer } from 'expo-router/drawer';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type DrawerContentComponentProps = Parameters<
  NonNullable<ComponentProps<typeof Drawer>['drawerContent']>
>[0];
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { getProfile, Profile } from '../../lib/api';
import { clearToken } from '../../lib/auth';

function MenuIcon({
  symbol,
  color,
}: {
  symbol: string;
  color: ColorValue | null | undefined;
}) {
  return (
    <Text style={{ fontSize: 19, color: color ?? '#475569', width: 26 }}>
      {symbol}
    </Text>
  );
}

function CustomDrawer(props: DrawerContentComponentProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const initials =
    profile?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join('')
      .toUpperCase() || 'SH';

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError('');

    try {
      if (Platform.OS !== 'web') {
        const Notifications = await import(
          'expo-notifications'
        );

        const scheduled =
          await Notifications.getAllScheduledNotificationsAsync();

        await Promise.all(
          scheduled
            .filter(
              (notification) =>
                notification.content.data?.source ===
                'studenthub-deadline'
            )
            .map((notification) =>
              Notifications.cancelScheduledNotificationAsync(
                notification.identifier
              )
            )
        );
      }

      await clearToken();
    } catch {
      setError(
        'Unable to complete logout. Please try again.'
      );
      setLoggingOut(false);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.brandContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>S</Text>
          </View>

          <View>
            <Text style={styles.brand}>StudentHub</Text>
            <Text style={styles.tagline}>
              Your student workspace
            </Text>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initials}
            </Text>
          </View>

          <View style={styles.profileInfo}>
            <Text
              style={styles.profileName}
              numberOfLines={2}
            >
              {profile?.name || 'Student'}
            </Text>

            <Text style={styles.profileLabel}>
              Canvas account
            </Text>

            <View style={styles.connectionRow}>
              <View
                style={[
                  styles.connectionDot,
                  !profile && {
                    backgroundColor: '#94A3B8',
                  },
                ]}
              />

              <Text style={styles.connectionText}>
                {profile
                  ? 'Connected'
                  : 'Profile unavailable'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>
          WORKSPACE
        </Text>

        {props.state.routes.map((route, index) => {
  const focused = props.state.index === index;
  const options = props.descriptors[route.key].options;

  return (
    <Pressable
      key={route.key}
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      onPress={() => {
        props.navigation.navigate(route.name);
        props.navigation.closeDrawer();
      }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginHorizontal: 12,
        marginVertical: 3,
        padding: 14,
        borderRadius: 12,
        backgroundColor: focused ? '#E9EEFF' : '#FFFFFF',
      }}
    >
      <MenuIcon
        symbol={
          route.name === 'index' ? '⌂' :
          route.name === 'calendar' ? '▦' :
          route.name === 'notifications' ? '♧' : '▤'
        }
        color={focused ? '#3157D5' : '#475569'}
      />
      <Text style={{
        fontSize: 14,
        fontWeight: '600',
        color: focused ? '#3157D5' : '#475569',
      }}>
        {typeof options.drawerLabel === 'string'
          ? options.drawerLabel
          : options.title || route.name}
      </Text>
    </Pressable>
  );
})}
      </ScrollView>

      <View style={styles.footer}>
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          disabled={loggingOut}
          onPress={logout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && { opacity: 0.7 },
          ]}
        >
          {loggingOut ? (
            <ActivityIndicator
              size="small"
              color="#DC2626"
            />
          ) : (
            <Text style={styles.logoutIcon}>↪</Text>
          )}

          <Text style={styles.logoutText}>
            {loggingOut ? 'Logging out...' : 'Log out'}
          </Text>
        </Pressable>

        <Text style={styles.version}>
          StudentHub · Version 1.0
        </Text>
      </View>
    </View>
  );
}

export default function DrawerLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => (
          <CustomDrawer {...props} />
        )}
        screenOptions={{
          headerShown: true,
          headerTintColor: '#172033',

          headerStyle: {
            backgroundColor: '#FFFFFF',
          },

          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 17,
          },

          headerShadowVisible: false,

          drawerStyle: {
            backgroundColor: '#FFFFFF',
            width: 300,
          },

          drawerActiveTintColor: '#3157D5',
          drawerActiveBackgroundColor: '#E9EEFF',
          drawerInactiveTintColor: '#475569',

          drawerLabelStyle: {
            fontSize: 14,
            fontWeight: '600',
          },

          drawerItemStyle: {
            borderRadius: 12,
            marginHorizontal: 12,
            marginVertical: 3,
          },
        }}
      >
        <Drawer.Screen
          name="index"
          options={{
            drawerLabel: 'Dashboard',
            title: 'StudentHub',
            drawerIcon: ({ color }) => (
              <MenuIcon symbol="⌂" color={color} />
            ),
          }}
        />

        <Drawer.Screen
          name="calendar"
          options={{
            drawerLabel: 'Calendar',
            title: 'Calendar',
            drawerIcon: ({ color }) => (
              <MenuIcon symbol="▦" color={color} />
            ),
          }}
        />

        <Drawer.Screen
          name="notifications"
          options={{
            drawerLabel: 'Notifications',
            title: 'Notifications',
            drawerIcon: ({ color }) => (
              <MenuIcon symbol="♧" color={color} />
            ),
          }}
        />

        <Drawer.Screen
          name="help"
          options={{
            drawerLabel: 'Student Resources',
            title: 'Student Resources',
            drawerIcon: ({ color }) => (
              <MenuIcon symbol="▤" color={color} />
            ),
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  scrollContent: {
    paddingBottom: 20,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 20,
    paddingVertical: 22,
  },

  logo: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#3157D5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },

  brand: {
    fontSize: 21,
    fontWeight: '800',
    color: '#172033',
    letterSpacing: -0.5,
  },

  tagline: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
  },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 26,
    gap: 12,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E9EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#3157D5',
    fontSize: 16,
    fontWeight: '800',
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172033',
  },

  profileLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },

  connectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 7,
  },

  connectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },

  connectionText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },

  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1.3,
    marginHorizontal: 24,
    marginBottom: 10,
  },

  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    padding: 16,
    paddingBottom: 28,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 14,
  },

  logoutIcon: {
    color: '#DC2626',
    fontSize: 22,
  },

  logoutText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginBottom: 12,
  },

  version: {
    color: '#94A3B8',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 16,
  },
});
