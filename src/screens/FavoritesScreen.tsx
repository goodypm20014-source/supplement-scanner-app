import React, { useState } from "react";
import { useTheme } from "../utils/ThemeContext";
import { View, Text, ScrollView, Pressable, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAppStore } from "../state/appStore";
import { useNavigation } from "@react-navigation/native";
import { ThemedText } from "../components/ThemedText";

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const favorites = useAppStore((s) => s.favorites);
  const stacks = useAppStore((s) => s.stacks);
  const canAccessFavorites = useAppStore((s) => s.canAccessFavorites);
  const removeFavorite = useAppStore((s) => s.removeFavorite);
  const addSupplementToStack = useAppStore((s) => s.addSupplementToStack);
  const hapticsEnabled = useAppStore((s) => s.settings.hapticsEnabled);
  const [selectedFavorite, setSelectedFavorite] = useState<any>(null);
  const [showStackModal, setShowStackModal] = useState(false);

  const hasAccess = canAccessFavorites();

  if (!hasAccess) {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["bottom"]}>
        <View className="px-4 py-3" style={{ paddingTop: 50, height: 60, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }} />
        
        <View className="flex-1 items-center justify-center px-8">
          <View className="bg-green-100 w-24 h-24 rounded-full items-center justify-center mb-6">
            <Ionicons name="heart" size={48} color="#22c55e" />
          </View>
          <ThemedText className="text-3xl font-bold text-center mb-3">
            Списък с любими
          </ThemedText>
          <ThemedText className="text-center text-base leading-6 mb-8" style={{ color: colors.textSecondary }}>
            Регистрирайте се безплатно за да запазвате любими съставки и да следите какво приемате
          </ThemedText>
          <Pressable className="bg-green-500 px-10 py-4 rounded-xl">
            <Text className="text-white font-bold text-lg">
              Регистрирайте се безплатно
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["bottom"]}>
      <View className="px-4 py-3" style={{ paddingTop: 50, height: 60, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }} />

      {favorites.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="heart-outline" size={64} color={colors.border} />
          <ThemedText className="text-lg mt-4 text-center" style={{ color: colors.textTertiary }}>
            Все още нямате любими съставки
          </ThemedText>
          <ThemedText className="text-sm mt-2 text-center" style={{ color: colors.textTertiary }}>
            Сканирайте продукти и добавяйте съставките към любими
          </ThemedText>
        </View>
      ) : (
        <ScrollView className="flex-1">
          {favorites.map((favorite) => (
            <Pressable
              key={favorite.id}
              onPress={() => {
                if (hapticsEnabled) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                setSelectedFavorite(favorite);
              }}
              className="px-4 py-4"
              style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1">
                  <ThemedText className="text-lg font-semibold mb-1">{favorite.name}</ThemedText>
                  <ThemedText className="text-sm" style={{ color: colors.textSecondary }}>
                    Добавено: {new Date(favorite.addedAt).toLocaleDateString("bg-BG")}
                  </ThemedText>
                </View>
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                    }
                    removeFavorite(favorite.id);
                  }}
                  className="ml-4 w-10 h-10 items-center justify-center"
                >
                  <Ionicons name="trash-outline" size={24} color={colors.error} />
                </Pressable>
              </View>
              
              {favorite.analysis && (
                <View className="mt-2 rounded-lg p-3" style={{ backgroundColor: colors.surface }}>
                  <View className="flex-row items-center mb-2">
                    <View className={`w-3 h-3 rounded-full mr-2 ${
                      favorite.analysis.overall_score >= 80 ? 'bg-green-500' :
                      favorite.analysis.overall_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <ThemedText className="font-semibold">
                      Оценка: {favorite.analysis.overall_score}/100
                    </ThemedText>
                  </View>
                  <ThemedText className="text-sm" style={{ color: colors.textSecondary }} numberOfLines={2}>
                    {favorite.analysis.summary}
                  </ThemedText>
                </View>
              )}

              <Pressable
                onPress={() => {
                  if (hapticsEnabled) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                  setSelectedFavorite(favorite);
                  setShowStackModal(true);
                }}
                className="mt-3 bg-amber-500 py-2 px-4 rounded-lg flex-row items-center justify-center"
              >
                <Ionicons name="add-circle-outline" size={20} color="#fff" />
                <Text className="text-white font-semibold ml-2">Добави към Stack</Text>
              </Pressable>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* Add to Stack Modal */}
      <Modal visible={showStackModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <SafeAreaView edges={["top"]} style={{ backgroundColor: colors.card }} className="rounded-t-3xl">
            <View className="px-6 pt-6 pb-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <View className="flex-row items-center justify-between">
                <ThemedText className="text-2xl font-bold">Избери Stack</ThemedText>
                <Pressable onPress={() => {
                  if (hapticsEnabled) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setShowStackModal(false);
                }}>
                  <Ionicons name="close" size={28} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>

          <View className="px-6 pb-8" style={{ backgroundColor: colors.card }}>

            <ScrollView style={{ maxHeight: 400 }}>
              {stacks.length === 0 ? (
                <View className="items-center py-8">
                  <Ionicons name="layers-outline" size={48} color={colors.border} />
                  <ThemedText className="mt-4" style={{ color: colors.textTertiary }}>Няма създадени stacks</ThemedText>
                  <Pressable
                    onPress={() => {
                      if (hapticsEnabled) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      }
                      setShowStackModal(false);
                      (navigation as any).navigate("Stacks");
                    }}
                    className="mt-4 bg-amber-500 px-6 py-3 rounded-lg"
                  >
                    <Text className="text-white font-semibold">Създай Stack</Text>
                  </Pressable>
                </View>
              ) : (
                stacks.map((stack) => (
                  <Pressable
                    key={stack.id}
                    onPress={() => {
                      if (hapticsEnabled) {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      }
                      if (selectedFavorite) {
                        addSupplementToStack(stack.id, selectedFavorite.name);
                        setShowStackModal(false);
                        alert(`"${selectedFavorite.name}" добавен към "${stack.name}"!`);
                      }
                    }}
                    className="rounded-xl p-4 mb-3"
                    style={{ borderWidth: 1, borderColor: colors.border }}
                  >
                    <ThemedText className="font-bold text-lg">{stack.name}</ThemedText>
                    <ThemedText className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                      {stack.supplements.length} съставки
                    </ThemedText>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
          
          <SafeAreaView edges={["bottom"]} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}
