import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add_cylinder" options={{ presentation: 'modal', title: 'Dodaj Butlę' }} />
    </Stack>
  );
}
