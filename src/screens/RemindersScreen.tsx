import React, { useState, useEffect } from "react";
import { useTheme } from "../utils/ThemeContext";
import { View, Text, ScrollView, Pressable, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAppStore } from "../state/appStore";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { ThemedText } from "../components/ThemedText";

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface Reminder {
  id: string;
  supplementName: string;
  time: string;
  days: number[]; // 0 = Sunday, 1 = Monday, etc.
  stackName: string;
  enabled: boolean;
}

const DAYS_BG = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

export default function RemindersScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const user = useAppStore((s) => s.user);
  const stacks = useAppStore((s) => s.stacks);
  const activeStackId = useAppStore((s) => s.activeStackId);
  const hapticsEnabled = useAppStore((s) => s.settings.hapticsEnabled);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    // Request notification permissions
    requestNotificationPermissions();
    
    // Load reminders from active stacks
    loadRemindersFromStacks();
  }, [stacks, activeStackId]);

  const requestNotificationPermissions = async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== "granted") {
      console.log("Notification permissions not granted");
    }
  };

  const loadRemindersFromStacks = () => {
    const allReminders: Reminder[] = [];
    
    // Only load reminders from the active stack
    const activeStack = activeStackId ? stacks.find(s => s.id === activeStackId) : null;
    
    if (activeStack && activeStack.reminders && activeStack.reminders.length > 0) {
      activeStack.reminders.forEach((reminder) => {
        allReminders.push({
          id: `${activeStack.id}-${reminder.supplementName}-${reminder.time}`,
          supplementName: reminder.supplementName,
          time: reminder.time,
          days: reminder.days,
          stackName: activeStack.name,
          enabled: reminder.enabled,
        });
      });
    }
    
    setReminders(allReminders);
    
    // Schedule notifications for enabled reminders
    allReminders.forEach((reminder) => {
      if (reminder.enabled) {
        scheduleNotification(reminder);
      }
    });
  };

  const scheduleNotification = async (reminder: Reminder) => {
    const [hours, minutes] = reminder.time.split(":").map(Number);
    
    // Schedule for each day
    reminder.days.forEach(async (day) => {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ Време за ${reminder.supplementName}`,
          body: `От stack: ${reminder.stackName}`,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          weekday: day === 0 ? 1 : day + 1, // expo uses 1=Sunday, 2=Monday
          hour: hours,
          minute: minutes,
          repeats: true,
        },
      });
    });
  };

  const toggleReminder = async (reminderId: string) => {
    if (hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id === reminderId) {
          const newEnabled = !r.enabled;
          
          if (newEnabled) {
            scheduleNotification(r);
          } else {
            // Cancel notifications for this reminder
            cancelNotification(r);
          }
          
          return { ...r, enabled: newEnabled };
        }
        return r;
      })
    );
  };

  const cancelNotification = async (reminder: Reminder) => {
    // Cancel all scheduled notifications (simple approach)
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    // Re-schedule all enabled reminders except this one
    reminders.forEach((r) => {
      if (r.enabled && r.id !== reminder.id) {
        scheduleNotification(r);
      }
    });
  };

  if (user.tier === "guest") {
    return (
      <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["top", "bottom"]}>
        <View className="px-4 py-3" style={{ paddingTop: 50, height: 60, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }} />

        <View className="flex-1 items-center justify-center px-8">
          <View className="bg-amber-100 w-24 h-24 rounded-full items-center justify-center mb-6">
            <Ionicons name="notifications" size={48} color="#f59e0b" />
          </View>
          <ThemedText className="text-3xl font-bold text-center mb-3">
            Напомняния
          </ThemedText>
          <ThemedText className="text-center text-base leading-6 mb-8" style={{ color: colors.textSecondary }}>
            Регистрирайте се безплатно за да получавате напомняния за прием на добавки
          </ThemedText>
          <Pressable className="bg-amber-500 px-10 py-4 rounded-xl">
            <Text className="text-white font-bold text-lg">
              Регистрирайте се безплатно
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["top", "bottom"]}>
      <View className="px-4 py-3" style={{ paddingTop: 50, height: 60, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }} />

      <ScrollView className="flex-1">
        {!activeStackId ? (
          <View className="flex-1 items-center justify-center px-8 py-16">
            <Ionicons name="star-outline" size={64} color={colors.border} />
            <ThemedText className="text-lg mt-4 text-center" style={{ color: colors.textTertiary }}>
              Няма активен stack
            </ThemedText>
            <ThemedText className="text-sm mt-2 text-center mb-6" style={{ color: colors.textTertiary }}>
              Задайте активен stack от екрана Стакове, за да виждате напомняния тук
            </ThemedText>
            <Pressable
              onPress={() => {
                if (hapticsEnabled) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                (navigation as any).navigate("Stacks");
              }}
              className="bg-amber-500 px-8 py-3 rounded-lg"
            >
              <Text className="text-white font-semibold">Отвори Стакове</Text>
            </Pressable>
          </View>
        ) : reminders.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8 py-16">
            <Ionicons name="alarm-outline" size={64} color={colors.border} />
            <ThemedText className="text-lg mt-4 text-center" style={{ color: colors.textTertiary }}>
              Няма настроени напомняния
            </ThemedText>
            <ThemedText className="text-sm mt-2 text-center" style={{ color: colors.textTertiary }}>
              Добавете напомняния към активния си stack
            </ThemedText>
          </View>
        ) : (
          <View className="px-4 py-4">
            <View className="flex-row items-center mb-4">
              <Ionicons name="alarm" size={24} color={colors.primary} />
              <ThemedText className="text-lg font-bold ml-2">
                Активни напомняния ({reminders.filter((r) => r.enabled).length})
              </ThemedText>
            </View>

            {reminders.map((reminder) => (
              <View
                key={reminder.id}
                className="rounded-xl p-4 mb-3"
                style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1">
                    <ThemedText className="font-bold text-lg mb-1">
                      {reminder.supplementName}
                    </ThemedText>
                    <View className="flex-row items-center">
                      <Ionicons name="layers-outline" size={14} color={colors.textSecondary} />
                      <ThemedText className="text-sm ml-1" style={{ color: colors.textSecondary }}>
                        {reminder.stackName}
                      </ThemedText>
                    </View>
                  </View>
                  <Switch
                    value={reminder.enabled}
                    onValueChange={() => toggleReminder(reminder.id)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={reminder.enabled ? "#fff" : colors.surface}
                  />
                </View>

                <View className="flex-row items-center mb-2">
                  <Ionicons name="time-outline" size={20} color={colors.info} />
                  <ThemedText className="text-base font-semibold ml-2">
                    {reminder.time}
                  </ThemedText>
                </View>

                <View className="flex-row items-center flex-wrap">
                  {reminder.days.map((day) => (
                    <View
                      key={day}
                      className="bg-blue-100 rounded-full w-8 h-8 items-center justify-center mr-2 mb-1"
                    >
                      <Text className="text-xs font-semibold text-blue-700">
                        {DAYS_BG[day]}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Info section */}
        <View className="mx-4 my-4 bg-blue-50 rounded-lg p-4 border border-blue-200">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={20} color="#3b82f6" />
            <View className="flex-1 ml-3">
              <Text className="text-sm text-blue-900 leading-5">
                Напомнянията се настройват автоматично от вашите активни стакове. Ще получавате нотификации на телефона в зададеното време.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
