import React from "react";
import { Text as RNText, TextProps, TextStyle } from "react-native";
import { useAppStore, FontSize } from "../state/appStore";
import { useTheme } from "../utils/ThemeContext";

// Font size multipliers
const fontSizeMultipliers: Record<FontSize, number> = {
  small: 0.875,   // 87.5%
  medium: 1,      // 100% (default)
  large: 1.125,   // 112.5%
  xlarge: 1.25,   // 125%
};

interface ThemedTextProps extends TextProps {
  style?: TextStyle | TextStyle[];
}

export function ThemedText({ style, ...props }: ThemedTextProps) {
  const fontSize = useAppStore((s) => s.settings.fontSize);
  const multiplier = fontSizeMultipliers[fontSize];
  const { colors } = useTheme();
  
  // Extract fontSize from style and apply multiplier
  const flatStyle = Array.isArray(style) 
    ? Object.assign({}, ...style) 
    : (style || {});
  
  const baseFontSize = (flatStyle as TextStyle).fontSize || 16;
  const scaledFontSize = baseFontSize * multiplier;
  
  // Check if color is already set in style
  const hasColor = flatStyle && 'color' in flatStyle;
  
  return (
    <RNText 
      {...props} 
      style={[
        !hasColor && { color: colors.text }, // Add theme color if not set
        style,
        { fontSize: scaledFontSize }
      ]}
    />
  );
}

// Helper to get scaled font size
export function useScaledFontSize(baseFontSize: number = 16): number {
  const fontSize = useAppStore((s) => s.settings.fontSize);
  const multiplier = fontSizeMultipliers[fontSize];
  return baseFontSize * multiplier;
}
