import React, { createContext, useContext, ReactNode, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { useAppStore } from "../state/appStore";

type Theme = "light" | "dark";

interface ThemeColors {
  // Backgrounds
  background: string;
  card: string;
  surface: string;
  
  // Text
  text: string;
  textSecondary: string;
  textTertiary: string;
  
  // Borders
  border: string;
  divider: string;
  
  // Interactive
  primary: string;
  secondary: string;
  
  // Status
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Category colors (preserved in dark mode with 50% brightness)
  vitamins: string;
  proteins: string;
  herbs: string;
  probiotics: string;
  multi: string;
  
  // Social colors (preserved)
  like: string;
  share: string;
  comment: string;
  bookmark: string;
}

const lightColors: ThemeColors = {
  // Backgrounds
  background: "#ffffff",
  card: "#ffffff",
  surface: "#f9fafb",
  
  // Text
  text: "#000000",
  textSecondary: "#4b5563",
  textTertiary: "#9ca3af",
  
  // Borders
  border: "#e5e7eb",
  divider: "#f3f4f6",
  
  // Interactive
  primary: "#3b82f6",
  secondary: "#6b7280",
  
  // Status
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6",
  
  // Category colors (full brightness)
  vitamins: "#f59e0b",  // Orange
  proteins: "#3b82f6",  // Blue
  herbs: "#10b981",     // Green
  probiotics: "#8b5cf6", // Purple
  multi: "#ec4899",     // Pink
  
  // Social colors
  like: "#ef4444",
  share: "#10b981",
  comment: "#3b82f6",
  bookmark: "#3b82f6",
};

const darkColors: ThemeColors = {
  // Backgrounds
  background: "#000000",
  card: "#1a1a1a",
  surface: "#2a2a2a",
  
  // Text
  text: "#ffffff",
  textSecondary: "#a3a3a3",
  textTertiary: "#737373",
  
  // Borders
  border: "#333333",
  divider: "#262626",
  
  // Interactive
  primary: "#3b82f6",
  secondary: "#9ca3af",
  
  // Status
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6",
  
  // Category colors (50% brightness - preserved)
  vitamins: "#b47506",   // Orange 50%
  proteins: "#1e4175",   // Blue 50%
  herbs: "#085d41",      // Green 50%
  probiotics: "#452e7b", // Purple 50%
  multi: "#76244c",      // Pink 50%
  
  // Social colors (preserved at full brightness)
  like: "#ef4444",
  share: "#10b981",
  comment: "#3b82f6",
  bookmark: "#3b82f6",
};

interface ThemeContextValue {
  theme: Theme;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  colors: lightColors,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themeMode = useAppStore((s) => s.settings.themeMode);
  const systemTheme = useColorScheme();
  const [forceUpdate, setForceUpdate] = useState(0);
  
  // Force re-render when system theme changes
  useEffect(() => {
    if (themeMode === "auto") {
      setForceUpdate(prev => prev + 1);
    }
  }, [systemTheme, themeMode]);
  
  // Determine active theme
  const activeTheme: Theme = 
    themeMode === "auto" 
      ? (systemTheme === "dark" ? "dark" : "light")
      : (themeMode === "dark" ? "dark" : "light");
  
  const colors = activeTheme === "dark" ? darkColors : lightColors;
  
  return (
    <ThemeContext.Provider value={{ theme: activeTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
