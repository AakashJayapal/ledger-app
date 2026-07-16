import { Tabs } from 'expo-router';
import { Home, CheckSquare, History, Folder, TrendingDown, MessageSquare } from 'lucide-react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: 'hsl(240, 5.8%, 9%)',
          borderBottomWidth: 1,
          borderBottomColor: 'hsl(240, 5.9%, 15%)',
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          color: 'hsl(0, 0%, 98%)',
        },
        tabBarStyle: {
          backgroundColor: 'hsl(240, 5.8%, 9%)',
          borderTopWidth: 1,
          borderTopColor: 'hsl(240, 5.9%, 15%)',
          paddingBottom: 8,
          paddingTop: 8,
          height: 64,
        },
        tabBarActiveTintColor: 'hsl(0, 0%, 98%)',
        tabBarInactiveTintColor: 'hsl(240, 5%, 64.9%)',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <Home size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarLabel: 'Inbox',
          tabBarIcon: ({ color }) => <CheckSquare size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          title: 'Timeline',
          tabBarLabel: 'Timeline',
          tabBarIcon: ({ color }) => <History size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="vault"
        options={{
          title: 'Vault',
          tabBarLabel: 'Vault',
          tabBarIcon: ({ color }) => <Folder size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="loans"
        options={{
          title: 'Loans',
          tabBarLabel: 'Loans',
          tabBarIcon: ({ color }) => <TrendingDown size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="ai"
        options={{
          title: 'AI CFO',
          tabBarLabel: 'Copilot',
          tabBarIcon: ({ color }) => <MessageSquare size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
