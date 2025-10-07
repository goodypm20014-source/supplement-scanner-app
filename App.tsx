import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useState, useEffect } from "react";
import AppNavigator from "./src/navigation/AppNavigator";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import { useAppStore } from "./src/state/appStore";
import { ThemeProvider } from "./src/utils/ThemeContext";

/*
IMPORTANT NOTICE: DO NOT REMOVE
There are already environment keys in the project. 
Before telling the user to add them, check if you already have access to the required keys through bash.
Directly access them with process.env.${key}

Correct usage:
process.env.EXPO_PUBLIC_VIBECODE_{key}
//directly access the key

Incorrect usage:
import { OPENAI_API_KEY } from '@env';
//don't use @env, its depreicated

Incorrect usage:
import Constants from 'expo-constants';
const openai_api_key = Constants.expoConfig.extra.apikey;
//don't use expo-constants, its depreicated

*/

export default function App() {
  const hasCompletedOnboarding = useAppStore((s) => s.user.hasCompletedOnboarding);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const setUserTier = useAppStore((s) => s.setUserTier);
  const addMockData = useAppStore((s) => s.addMockData);
  const user = useAppStore((s) => s.user);
  const [showWelcome, setShowWelcome] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Auto-upgrade to premium for testing (DEV MODE) - do this FIRST
    if (!initialized) {
      if (user.tier === "guest") {
        setUserTier("premium");
        addMockData();
        console.log("[App] Auto-upgraded to premium with mock data for testing");
      }
      setInitialized(true);
    }
    
    setShowWelcome(!hasCompletedOnboarding);
  }, [hasCompletedOnboarding, initialized]);

  if (showWelcome) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <WelcomeScreen onComplete={completeOnboarding} />
          <StatusBar style="auto" />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationContainer>
            <AppNavigator />
            <StatusBar style="auto" />
          </NavigationContainer>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
