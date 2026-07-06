import { Tabs } from 'expo-router';
import { Package, ShoppingCart, FileText, Bot } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#3b82f6' }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Magazyn',
          tabBarIcon: ({ color }) => <Package color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Zamówienia',
          tabBarIcon: ({ color }) => <ShoppingCart color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Faktury',
          tabBarIcon: ({ color }) => <FileText color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Asystent',
          tabBarIcon: ({ color }) => <Bot color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
