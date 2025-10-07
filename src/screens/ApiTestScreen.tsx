import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { authApi, postsApi, healthCheck } from '../api/backend-api';

export default function ApiTestScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const addResult = (text: string) => {
    setResults((prev) => [`${new Date().toLocaleTimeString()}: ${text}`, ...prev]);
  };

  const testHealthCheck = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const result = await healthCheck();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addResult(`✅ Health Check: ${JSON.stringify(result)}`);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Health Check Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testRegister = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const randomNum = Math.floor(Math.random() * 10000);
      const result = await authApi.register(
        `Test User ${randomNum}`,
        `test${randomNum}@example.com`,
        'password123'
      );
      
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        addResult(`✅ Register Success: User ID ${result.data?.user.id}`);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        addResult(`❌ Register Failed: ${result.error}`);
      }
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Register Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testGetFeed = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const result = await postsApi.getFeed();
      
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        addResult(`✅ Get Feed: ${result.data?.length || 0} posts`);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        addResult(`❌ Get Feed Failed: ${result.error}`);
      }
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Get Feed Error: ${error.message}`);
    }
    setLoading(false);
  };

  const testCreatePost = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      const result = await postsApi.createPost({
        content: 'Test post from React Native app!',
        type: 'text',
      });
      
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        addResult(`✅ Create Post: ID ${result.data?.id}`);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        addResult(`❌ Create Post Failed: ${result.error}`);
      }
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Create Post Error: ${error.message}`);
    }
    setLoading(false);
  };

  const clearResults = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setResults([]);
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }} className="bg-white">
      <View className="px-4 py-3 border-b border-gray-200">
        <Text className="text-2xl font-bold">API Test Screen</Text>
        <Text className="text-sm text-gray-600 mt-1">
          Test backend connection: 145.223.96.213
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* Test Buttons */}
        <View className="space-y-3">
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              (navigation as any).navigate('NetworkTest');
            }}
            disabled={loading}
            className="bg-red-500 rounded-lg py-4 px-4 active:bg-red-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              🔧 Network Diagnostics
            </Text>
          </Pressable>
          
          <Pressable
            onPress={testHealthCheck}
            disabled={loading}
            className="bg-blue-500 rounded-lg py-4 px-4 active:bg-blue-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              1️⃣ Test Health Check
            </Text>
          </Pressable>

          <Pressable
            onPress={testRegister}
            disabled={loading}
            className="bg-green-500 rounded-lg py-4 px-4 active:bg-green-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              2️⃣ Test Register (Random User)
            </Text>
          </Pressable>

          <Pressable
            onPress={testGetFeed}
            disabled={loading}
            className="bg-purple-500 rounded-lg py-4 px-4 active:bg-purple-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              3️⃣ Test Get Feed
            </Text>
          </Pressable>

          <Pressable
            onPress={testCreatePost}
            disabled={loading}
            className="bg-orange-500 rounded-lg py-4 px-4 active:bg-orange-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              4️⃣ Test Create Post (Must Register First)
            </Text>
          </Pressable>

          <Pressable
            onPress={clearResults}
            disabled={loading}
            className="bg-gray-500 rounded-lg py-4 px-4 active:bg-gray-600 mt-2"
          >
            <Text className="text-white font-semibold text-center text-base">
              🗑️ Clear Results
            </Text>
          </Pressable>
        </View>

        {/* Loading Indicator */}
        {loading && (
          <View className="py-6">
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        )}

        {/* Results */}
        {results.length > 0 && (
          <View className="mt-6">
            <Text className="text-lg font-bold mb-3">Results Log:</Text>
            {results.map((result, index) => (
              <View key={index} className="bg-gray-100 p-3 rounded-lg mb-2">
                <Text className="text-xs font-mono">{result}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
