import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

export default function NetworkTestScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const addResult = (text: string) => {
    setResults((prev) => [`${new Date().toLocaleTimeString()}: ${text}`, ...prev]);
  };

  const testPublicAPI = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      addResult('Testing public API (jsonplaceholder.typicode.com)...');
      const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');
      const data = await response.json();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addResult(`✅ Public API works! Got post: "${data.title}"`);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Public API failed: ${error.message}`);
    }
    setLoading(false);
  };

  const testBackendHTTP = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      addResult('Testing backend via LOCAL PROXY (localhost:3001)...');
      const response = await fetch('http://localhost:3001/health', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addResult(`✅ Proxy works! Backend status: ${data.status}`);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ Proxy failed: ${error.message}`);
    }
    setLoading(false);
  };

  const testBackendAPI = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      addResult('Testing backend API via PROXY (/api/posts)...');
      const response = await fetch('http://localhost:3001/api/posts', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addResult(`✅ API via Proxy works! Posts: ${JSON.stringify(data).slice(0, 100)}`);
    } catch (error: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      addResult(`❌ API via Proxy failed: ${error.message}`);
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
        <Text className="text-2xl font-bold">Network Test</Text>
        <Text className="text-sm text-gray-600 mt-1">
          🔧 Proxy: localhost:3001 → 145.223.96.213
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <View className="space-y-3">
          <Pressable
            onPress={testPublicAPI}
            disabled={loading}
            className="bg-green-500 rounded-lg py-4 px-4 active:bg-green-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              1️⃣ Test Public API (HTTPS)
            </Text>
          </Pressable>

          <Pressable
            onPress={testBackendHTTP}
            disabled={loading}
            className="bg-blue-500 rounded-lg py-4 px-4 active:bg-blue-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              2️⃣ Test Proxy → Backend Health
            </Text>
          </Pressable>

          <Pressable
            onPress={testBackendAPI}
            disabled={loading}
            className="bg-purple-500 rounded-lg py-4 px-4 active:bg-purple-600"
          >
            <Text className="text-white font-semibold text-center text-base">
              3️⃣ Test Proxy → Backend API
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

        {loading && (
          <View className="py-6">
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        )}

        {results.length > 0 && (
          <View className="mt-6">
            <Text className="text-lg font-bold mb-3">Test Results:</Text>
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
