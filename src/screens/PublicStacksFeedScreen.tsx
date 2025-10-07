import React, { useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAppStore, Stack } from "../state/appStore";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../utils/ThemeContext";
import { ThemedText } from "../components/ThemedText";

export default function PublicStacksFeedScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const user = useAppStore((s) => s.user);
  const stacks = useAppStore((s) => s.stacks);
  const isFollowingUser = useAppStore((s) => s.isFollowingUser);
  const hapticsEnabled = useAppStore((s) => s.settings.hapticsEnabled);

  const [filter, setFilter] = useState<"all" | "following" | "popular">("all");

  // Get all public stacks (in a real app, this would come from backend)
  const publicStacks = stacks.filter((s) => s.isPublic);

  // Apply filters
  const filteredStacks = publicStacks.filter((stack) => {
    if (filter === "following") {
      return isFollowingUser(stack.createdBy);
    }
    return true;
  });

  // Sort by popularity for "popular" filter
  const sortedStacks = [...filteredStacks].sort((a, b) => {
    if (filter === "popular") {
      return b.likes.length - a.likes.length;
    }
    return b.createdAt - a.createdAt;
  });

  const handleStackPress = (stackId: string) => {
    if (hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    (navigation as any).navigate("StackDetail", { stackId });
  };

  const renderStackCard = (stack: Stack) => {
    const isOwnStack = stack.createdBy === user.id;

    return (
      <Pressable
        key={stack.id}
        onPress={() => handleStackPress(stack.id)}
        className="rounded-xl p-4 mb-3"
        style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
      >
        {/* Creator info */}
        <View className="flex-row items-center mb-3">
          <View className="w-10 h-10 rounded-full bg-amber-500 items-center justify-center mr-3">
            <Text className="text-white font-bold">{stack.createdByName[0]}</Text>
          </View>
          <View className="flex-1">
            <ThemedText className="font-semibold">{stack.createdByName}</ThemedText>
            <ThemedText className="text-xs" style={{ color: colors.textSecondary }}>
              {new Date(stack.createdAt).toLocaleDateString("bg-BG")}
            </ThemedText>
          </View>
          {isOwnStack && (
            <View className="bg-blue-100 px-2 py-1 rounded">
              <Text className="text-xs text-blue-600 font-semibold">МОЙ</Text>
            </View>
          )}
        </View>

        {/* Stack info */}
        <View className="mb-3">
          <ThemedText className="text-lg font-bold mb-1">{stack.name}</ThemedText>
          {stack.description && (
            <ThemedText className="text-sm leading-5" style={{ color: colors.textSecondary }} numberOfLines={2}>
              {stack.description}
            </ThemedText>
          )}
        </View>

        {/* AI Analysis indicator */}
        {stack.aiAnalysis && (
          <View className="flex-row items-center mb-3">
            <View
              className={`w-2 h-2 rounded-full mr-2 ${
                stack.aiAnalysis.compatibility >= 80
                  ? "bg-green-500"
                  : stack.aiAnalysis.compatibility >= 60
                  ? "bg-yellow-500"
                  : "bg-red-500"
              }`}
            />
            <ThemedText className="text-sm" style={{ color: colors.textSecondary }}>
              AI съвместимост: {stack.aiAnalysis.compatibility}%
            </ThemedText>
          </View>
        )}

        {/* Supplements preview */}
        <View className="flex-row flex-wrap mb-3">
          {stack.supplements.slice(0, 3).map((supp, idx) => (
            <View key={idx} className="px-2 py-1 rounded mr-2 mb-1" style={{ backgroundColor: colors.surface }}>
              <ThemedText className="text-xs">{supp}</ThemedText>
            </View>
          ))}
          {stack.supplements.length > 3 && (
            <View className="px-2 py-1 rounded" style={{ backgroundColor: colors.surface }}>
              <ThemedText className="text-xs">+{stack.supplements.length - 3}</ThemedText>
            </View>
          )}
        </View>

        {/* Social stats */}
        <View className="flex-row items-center pt-3" style={{ borderTopWidth: 1, borderTopColor: colors.divider }}>
          <View className="flex-row items-center mr-5">
            <Ionicons name="heart" size={18} color={colors.like} />
            <ThemedText className="text-sm ml-1 font-semibold">
              {stack.likes?.length || 0}
            </ThemedText>
          </View>
          <View className="flex-row items-center mr-5">
            <Ionicons name="chatbubble" size={16} color={colors.comment} />
            <ThemedText className="text-sm ml-1 font-semibold">
              {stack.comments?.length || 0}
            </ThemedText>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="eye" size={18} color={colors.textSecondary} />
            <ThemedText className="text-sm ml-1 font-semibold">
              {stack.followers?.length || 0} следват
            </ThemedText>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["top"]}>
      {/* Header */}
      <View className="px-4 py-3" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View className="flex-row items-center justify-between mb-4">
          <ThemedText className="text-2xl font-bold">Открий Стакове</ThemedText>
          <Pressable
            onPress={() => {
              if (hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              navigation.goBack();
            }}
          >
            <Ionicons name="close" size={28} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* Filter tabs */}
        <View className="flex-row">
          <Pressable
            onPress={() => {
              if (hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setFilter("all");
            }}
            className="flex-1 py-2"
            style={{ borderBottomWidth: 2, borderBottomColor: filter === "all" ? colors.primary : "transparent" }}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{ color: filter === "all" ? colors.primary : colors.textSecondary }}
            >
              Всички
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              if (hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setFilter("following");
            }}
            className="flex-1 py-2"
            style={{ borderBottomWidth: 2, borderBottomColor: filter === "following" ? colors.primary : "transparent" }}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{ color: filter === "following" ? colors.primary : colors.textSecondary }}
            >
              Следвани
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              if (hapticsEnabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setFilter("popular");
            }}
            className="flex-1 py-2"
            style={{ borderBottomWidth: 2, borderBottomColor: filter === "popular" ? colors.primary : "transparent" }}
          >
            <ThemedText
              className="text-center font-semibold"
              style={{ color: filter === "popular" ? colors.primary : colors.textSecondary }}
            >
              Популярни
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* Content */}
      {sortedStacks.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="layers-outline" size={64} color={colors.border} />
          <ThemedText className="text-lg mt-4 text-center" style={{ color: colors.textTertiary }}>
            {filter === "following"
              ? "Все още не следвате никого"
              : "Няма публични стакове"}
          </ThemedText>
          <ThemedText className="text-sm mt-2 text-center" style={{ color: colors.textTertiary }}>
            {filter === "following"
              ? "Открийте потребители и следвайте техните стакове"
              : "Бъдете първите, които споделят stack"}
          </ThemedText>
        </View>
      ) : (
        <ScrollView className="flex-1 p-4">
          {sortedStacks.map(renderStackCard)}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
