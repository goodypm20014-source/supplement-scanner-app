# URGENT: Apply Theme NOW

Execute these exact changes to complete theme implementation:

## For EACH screen file:

### 1. Add useTheme hook (if missing):
```typescript
const { colors, theme } = useTheme();
```

### 2. Import ThemedText:
```typescript
import { ThemedText } from "../components/ThemedText";
```

### 3. Replace these EXACT patterns:

```typescript
// Backgrounds
className="bg-white" → style={{ backgroundColor: colors.background }}
className="bg-gray-50" → style={{ backgroundColor: colors.surface }}
className="bg-gray-100" → style={{ backgroundColor: colors.surface }}

// Text colors
className="text-black" → style={{ color: colors.text }}
className="text-gray-600" → style={{ color: colors.textSecondary }}
className="text-gray-700" → style={{ color: colors.textSecondary }}
className="text-gray-500" → style={{ color: colors.textTertiary }}
className="text-gray-400" → style={{ color: colors.textTertiary }}

// Borders
className="border-gray-200" → style={{ borderColor: colors.border }}
className="border-gray-100" → style={{ borderColor: colors.divider }}

// Text component
<Text → <ThemedText
</Text> → </ThemedText>
```

DO THIS NOW FOR ALL 12 FILES!
