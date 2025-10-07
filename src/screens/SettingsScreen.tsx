import React from "react";
import { useTheme } from "../utils/ThemeContext";
import { View, Text, ScrollView, Pressable, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation } from "@react-navigation/native";
import { useAppStore, ThemeMode, FontSize } from "../state/appStore";

export default function SettingsScreen() {
  const navigation = useNavigation();
  
  // Get settings from store
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const setFontSize = useAppStore((s) => s.setFontSize);
  const toggleHaptics = useAppStore((s) => s.toggleHaptics);

  const handleHapticToggle = (value: boolean) => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    updateSettings({ hapticsEnabled: value });
  };

  const handleThemeChange = (mode: ThemeMode) => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setThemeMode(mode);
  };

  const handleFontSizeChange = (size: FontSize) => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFontSize(size);
  };

  const handleBack = () => {
    if (settings.hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center">
        <Pressable onPress={handleBack} className="mr-3" hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </Pressable>
        <Text className="text-2xl font-bold text-gray-900">Настройки</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Appearance Section */}
        <View className="mt-6">
          <Text className="px-4 text-xs font-semibold text-gray-500 mb-3">
            ИЗГЛЕД
          </Text>

          {/* Theme Mode */}
          <View className="bg-white px-4 py-4 border-b border-gray-200">
            <Text className="text-base font-semibold mb-3 text-gray-900">Тема</Text>
            <View className="flex-row gap-2">
              {/* Auto */}
              <Pressable
                onPress={() => handleThemeChange("auto")}
                className={`flex-1 py-3 rounded-xl border-2 items-center ${
                  settings.themeMode === "auto"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Ionicons
                  name="bulb"
                  size={24}
                  color={settings.themeMode === "auto" ? "#3b82f6" : "#666"}
                />
                <Text
                  className={`text-sm mt-1 text-center ${
                    settings.themeMode === "auto" ? "text-blue-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Автоматично
                </Text>
                <Text
                  className={`text-xs mt-0.5 text-center ${
                    settings.themeMode === "auto" ? "text-blue-500" : "text-gray-400"
                  }`}
                >
                  (според часа)
                </Text>
              </Pressable>

              {/* Light */}
              <Pressable
                onPress={() => handleThemeChange("light")}
                className={`flex-1 py-3 rounded-xl border-2 items-center ${
                  settings.themeMode === "light"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Ionicons
                  name="sunny"
                  size={24}
                  color={settings.themeMode === "light" ? "#3b82f6" : "#666"}
                />
                <Text
                  className={`text-sm mt-1 ${
                    settings.themeMode === "light" ? "text-blue-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Светла
                </Text>
              </Pressable>

              {/* Dark */}
              <Pressable
                onPress={() => handleThemeChange("dark")}
                className={`flex-1 py-3 rounded-xl border-2 items-center ${
                  settings.themeMode === "dark"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Ionicons
                  name="moon"
                  size={24}
                  color={settings.themeMode === "dark" ? "#3b82f6" : "#666"}
                />
                <Text
                  className={`text-sm mt-1 ${
                    settings.themeMode === "dark" ? "text-blue-600 font-semibold" : "text-gray-600"
                  }`}
                >
                  Тъмна
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Font Size */}
          <View className="bg-white px-4 py-4 border-b border-gray-200">
            <Text className="text-base font-semibold mb-3 text-gray-900">Размер на шрифта</Text>
            <View className="gap-2">
              {/* Small */}
              <Pressable
                onPress={() => handleFontSizeChange("small")}
                className={`py-3 px-4 rounded-xl border-2 flex-row items-center justify-between ${
                  settings.fontSize === "small"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Text
                  className={settings.fontSize === "small" ? "text-blue-600 font-semibold" : "text-gray-600"}
                  style={{ fontSize: 14 }}
                >
                  Малък шрифт
                </Text>
                {settings.fontSize === "small" && (
                  <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
                )}
              </Pressable>

              {/* Medium */}
              <Pressable
                onPress={() => handleFontSizeChange("medium")}
                className={`py-3 px-4 rounded-xl border-2 flex-row items-center justify-between ${
                  settings.fontSize === "medium"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Text
                  className={settings.fontSize === "medium" ? "text-blue-600 font-semibold" : "text-gray-600"}
                  style={{ fontSize: 16 }}
                >
                  Нормален шрифт
                </Text>
                {settings.fontSize === "medium" && (
                  <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
                )}
              </Pressable>

              {/* Large */}
              <Pressable
                onPress={() => handleFontSizeChange("large")}
                className={`py-3 px-4 rounded-xl border-2 flex-row items-center justify-between ${
                  settings.fontSize === "large"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Text
                  className={settings.fontSize === "large" ? "text-blue-600 font-semibold" : "text-gray-600"}
                  style={{ fontSize: 18 }}
                >
                  Голям шрифт
                </Text>
                {settings.fontSize === "large" && (
                  <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
                )}
              </Pressable>

              {/* XLarge */}
              <Pressable
                onPress={() => handleFontSizeChange("xlarge")}
                className={`py-3 px-4 rounded-xl border-2 flex-row items-center justify-between ${
                  settings.fontSize === "xlarge"
                    ? "bg-blue-50 border-blue-500"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <Text
                  className={settings.fontSize === "xlarge" ? "text-blue-600 font-semibold" : "text-gray-600"}
                  style={{ fontSize: 20 }}
                >
                  Много голям шрифт
                </Text>
                {settings.fontSize === "xlarge" && (
                  <Ionicons name="checkmark-circle" size={24} color="#3b82f6" />
                )}
              </Pressable>
            </View>
          </View>
        </View>

        {/* Interaction Section */}
        <View className="mt-6">
          <Text className="px-4 text-xs font-semibold text-gray-500 mb-3">
            ВЗАИМОДЕЙСТВИЕ
          </Text>

          {/* Haptics Toggle */}
          <View className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-base font-semibold mb-1 text-gray-900">Хаптична обратна връзка</Text>
              <Text className="text-sm text-gray-500">
                Вибрации при натискане на бутони
              </Text>
            </View>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={handleHapticToggle}
              trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
              thumbColor={settings.hapticsEnabled ? "#3b82f6" : "#f3f4f6"}
            />
          </View>

          {/* Sound Toggle */}
          <View className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-base font-semibold mb-1 text-gray-900">Звукови ефекти</Text>
              <Text className="text-sm text-gray-500">
                Звуци при действия в приложението
              </Text>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={(value) => {
                if (settings.hapticsEnabled) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                updateSettings({ soundEnabled: value });
              }}
              trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
              thumbColor={settings.soundEnabled ? "#3b82f6" : "#f3f4f6"}
            />
          </View>
        </View>

        {/* Notifications Section */}
        <View className="mt-6">
          <Text className="px-4 text-xs font-semibold text-gray-500 mb-3">
            ИЗВЕСТИЯ
          </Text>

          {/* Notifications Toggle */}
          <View className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between">
            <View className="flex-1 mr-4">
              <Text className="text-base font-semibold mb-1 text-gray-900">Push известия</Text>
              <Text className="text-sm text-gray-500">
                Уведомления за нови съобщения и напомняния
              </Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(value) => {
                if (settings.hapticsEnabled) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                updateSettings({ notificationsEnabled: value });
              }}
              trackColor={{ false: "#d1d5db", true: "#93c5fd" }}
              thumbColor={settings.notificationsEnabled ? "#3b82f6" : "#f3f4f6"}
            />
          </View>
        </View>

        {/* About Section */}
        <View className="mt-6 mb-8">
          <Text className="px-4 text-xs font-semibold text-gray-500 mb-3">
            ЗА ПРИЛОЖЕНИЕТО
          </Text>

          {/* Version */}
          <Pressable
            onPress={() => {
              if (settings.hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between"
          >
            <Text className="text-base text-gray-900">Версия</Text>
            <Text className="text-gray-500">1.0.0</Text>
          </Pressable>

          {/* Privacy Policy */}
          <Pressable
            onPress={() => {
              if (settings.hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between"
          >
            <Text className="text-base text-gray-900">Политика за поверителност</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </Pressable>

          {/* Terms of Service */}
          <Pressable
            onPress={() => {
              if (settings.hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between"
          >
            <Text className="text-base text-gray-900">Условия за ползване</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </Pressable>

          {/* Contact */}
          <Pressable
            onPress={() => {
              if (settings.hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            className="bg-white px-4 py-4 border-b border-gray-200 flex-row items-center justify-between"
          >
            <Text className="text-base text-gray-900">Свържете се с нас</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
