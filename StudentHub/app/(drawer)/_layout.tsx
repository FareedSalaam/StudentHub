
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function DrawerLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          headerShown: true,
          headerTintColor: '#172033',

          headerStyle: {
            backgroundColor: '#FFFFFF',
          },

          headerShadowVisible: false,

          drawerStyle: {
            backgroundColor: '#FFFFFF',
            width: 290,
          },

          drawerActiveTintColor: '#3157D5',
          drawerActiveBackgroundColor: '#E9EEFF',
          drawerInactiveTintColor: '#475569',

          drawerLabelStyle: {
            fontSize: 14,
            fontWeight: '600',
          },
        }}
      >
        <Drawer.Screen
          name="index"
          options={{
            drawerLabel: 'Dashboard',
            title: 'StudentHub',
          }}
        />

        <Drawer.Screen
          name="calendar"
          options={{
            drawerLabel: 'Calendar',
            title: 'Calendar',
          }}
        />

        <Drawer.Screen
          name="notifications"
          options={{
            drawerLabel: 'Notifications',
            title: 'Notifications',
          }}
        />

        <Drawer.Screen
          name="help"
          options={{
            drawerLabel: 'Student Resources',
            title: 'Student Resources',
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}
