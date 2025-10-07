import React from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ApiStatusBannerProps {
  mode: 'checking' | 'online' | 'offline';
  onRetry?: () => void;
}

export default function ApiStatusBanner({ mode, onRetry }: ApiStatusBannerProps) {
  if (mode === 'checking') {
    return (
      <View className="bg-blue-100 px-4 py-2 flex-row items-center">
        <Ionicons name="sync" size={20} color="#3b82f6" />
        <Text className="text-blue-800 text-xs ml-2">
          Проверяваме връзката с backend...
        </Text>
      </View>
    );
  }

  if (mode === 'offline') {
    return (
      <View className="bg-amber-100 px-4 py-3 flex-col">
        <View className="flex-row items-center mb-2">
          <Ionicons name="information-circle" size={20} color="#f59e0b" />
          <Text className="text-amber-900 font-semibold ml-2 flex-1">
            Development Mode
          </Text>
          {onRetry && (
            <Pressable onPress={onRetry}>
              <Ionicons name="refresh" size={20} color="#f59e0b" />
            </Pressable>
          )}
        </View>
        <Text className="text-amber-800 text-xs leading-5">
          Приложението работи с локални данни. Backend API е на external сървър който не е достъпен от тази среда. Всички функции работят нормално с Zustand storage.
        </Text>
      </View>
    );
  }

  return (
    <View className="bg-green-100 px-4 py-2 flex-row items-center">
      <Ionicons name="cloud-done" size={20} color="#22c55e" />
      <Text className="text-green-800 text-xs ml-2">
        ✓ Свързан с backend API
      </Text>
    </View>
  );
}
