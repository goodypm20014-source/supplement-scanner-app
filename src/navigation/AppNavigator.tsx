import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { View, Text } from "react-native";
import * as Haptics from 'expo-haptics';
import FeedScreen from "../screens/FeedScreen";
import ScanScreen from "../screens/ScanScreen";
import DatabaseScreen from "../screens/DatabaseScreen";
import RemindersScreen from "../screens/RemindersScreen";
import MessagesScreen from "../screens/MessagesScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ScanResultScreen from "../screens/ScanResultScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import StacksScreen from "../screens/StacksScreen";
import StackDetailScreen from "../screens/StackDetailScreen";
import PublicStacksFeedScreen from "../screens/PublicStacksFeedScreen";
import RegistrationScreen from "../screens/RegistrationScreen";
import EditProfileScreen from "../screens/EditProfileScreen";
import SettingsScreen from "../screens/SettingsScreen";
import ApiTestScreen from "../screens/ApiTestScreen";
import NetworkTestScreen from "../screens/NetworkTestScreen";
import { useAppStore } from "../state/appStore";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Mock notification count - should come from state
const NEW_PRODUCTS_COUNT = 2;

function TabNavigator() {
  const stacks = useAppStore((s) => s.stacks);
  const activeStackId = useAppStore((s) => s.activeStackId);
  
  // Count active reminders from ONLY the active stack
  const activeStack = activeStackId ? stacks.find(s => s.id === activeStackId) : null;
  const activeRemindersCount = activeStack?.reminders?.filter(r => r.enabled).length || 0;
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: "#8E8E93",
      }}
      screenListeners={{
        tabPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      }}
    >
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          tabBarLabel: "Начало",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          tabBarLabel: "Сканирай",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="scan" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Database"
        component={DatabaseScreen}
        options={{
          tabBarLabel: "Библиотека",
          tabBarIcon: ({ color, size, focused }) => (
            <View>
              <Ionicons name="library" size={size} color={color} />
              {NEW_PRODUCTS_COUNT > 0 && (
                <View
                  style={{
                    position: "absolute",
                    right: -6,
                    top: -3,
                    backgroundColor: "#ef4444",
                    borderRadius: 10,
                    minWidth: 18,
                    height: 18,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: 4,
                  }}
                >
                  <Text style={{ color: "white", fontSize: 10, fontWeight: "bold" }}>
                    {NEW_PRODUCTS_COUNT}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{
          tabBarLabel: "Напомняния",
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="alarm" size={size} color={color} />
              {activeRemindersCount > 0 && (
                <View
                  style={{
                    position: "absolute",
                    right: -6,
                    top: -3,
                    backgroundColor: "#f59e0b",
                    borderRadius: 10,
                    minWidth: 18,
                    height: 18,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: 4,
                  }}
                >
                  <Text style={{ color: "white", fontSize: 10, fontWeight: "bold" }}>
                    {activeRemindersCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Профил",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ApiTest"
        component={ApiTestScreen}
        options={{
          tabBarLabel: "API Test",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="code" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen
        name="ScanResult"
        component={ScanResultScreen}
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          presentation: "card",
          headerShown: true,
          title: "Любими съставки",
        }}
      />
      <Stack.Screen
        name="Stacks"
        component={StacksScreen}
        options={{
          presentation: "card",
          headerShown: true,
          title: "Мои стакове",
        }}
      />
      <Stack.Screen
        name="StackDetail"
        component={StackDetailScreen}
        options={{
          presentation: "card",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PublicStacksFeed"
        component={PublicStacksFeedScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Registration"
        component={RegistrationScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          presentation: "card",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: "card",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="NetworkTest"
        component={NetworkTestScreen}
        options={{
          presentation: "card",
          headerShown: true,
          title: "Network Test",
        }}
      />
    </Stack.Navigator>
  );
}
