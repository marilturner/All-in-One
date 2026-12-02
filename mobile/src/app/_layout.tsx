
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
  Stack,
} from 'expo-router';

import { useColorScheme } from 'react-native';

import {
  SessionProvider,
} from '../context/SessionContext';

export default function RootLayout() {

  const colorScheme = useColorScheme();

  return (

    <SessionProvider>

      <ThemeProvider
        value={
          colorScheme === 'dark'
            ? DarkTheme
            : DefaultTheme
        }
      >

        <Stack>

          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
            }}
          />

          <Stack.Screen
            name="connection-test"
            options={{
              title: 'Backend Connection Test',
              headerShown: true,
            }}
          />

          <Stack.Screen
            name="dashboard"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="menu"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="order"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="kitchen"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="checkout"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="inventory"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="reports"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

          <Stack.Screen
            name="forecast"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />

        </Stack>

      </ThemeProvider>

    </SessionProvider>

  );

}
