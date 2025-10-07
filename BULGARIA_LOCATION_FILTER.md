# EXIF Anti-Spam + Bulgaria Location Filter 🇧🇬

## Overview
Автоматична система за защита от спам и фалшиви ревюта. Проверява снимките преди качване и блокира невалидни изображения **без да разкрива точната причина**.

## Validation Rules

### 1. ✅ Device Verification (30 точки)
- Снимката трябва да има EXIF device data
- Предпочита се съвпадение с текущото устройство

### 2. ✅ Timestamp Verification (40 точки)
- Не по-нова от 5 секунди (блокира screenshots)
- Не по-стара от 30 дни (искаме актуални снимки)

### 3. 🇧🇬 **BULGARIA LOCATION (MANDATORY)**
- **GPS координатите ТРЯБВА да са в България**
- Латитуда: 41.2° - 44.2° N
- Дължина: 22.3° - 28.6° E
- **Hard rejection ако снимката е извън България**

### 4. ✅ GPS Data (20 точки)
- Бонус точки ако има GPS координати

### 5. ✅ Camera Settings (10 точки)
- Бонус точки за професионални camera metadata

## Location Boundaries

```
        28.6°E (East)
            │
   44.2°N ──┼── (North)
            │
         🇧🇬 България
            │
   41.2°N ──┼── (South)
            │
        22.3°E (West)
```

### Bulgaria GPS Bounds:
```javascript
{
  minLat: 41.2,  // Южна граница
  maxLat: 44.2,  // Северна граница  
  minLng: 22.3,  // Западна граница
  maxLng: 28.6,  // Източна граница
}
```

## What Gets Rejected

### ❌ Auto-Rejected (No Questions Asked):
1. **Screenshot** - няма EXIF данни
2. **Старa снимка** - над 30 дни
3. **Instant screenshot** - под 5 секунди
4. **🇧🇬 ИЗВЪН БЪЛГАРИЯ** - GPS показва друга държава
5. **Нисък trust score** - под 60/100 точки

## User Experience

### ✅ Valid Photo (From Bulgaria)
```
User uploads → Validation passes → Image added → Success!
```

### ❌ Invalid Photo (Any Reason)
```
User uploads → Validation fails → Modal pops up:

┌──────────────────────────────────┐
│         🛡️                       │
│   Анти-спам филтър               │
│                                  │
│   Анти спам филтъра не хареса    │
│   това изображение. Не се        │
│   сърдете, той е тук за да ви    │
│   предпази от лъжлива информация.│
│                                  │
│       [Разбрах]                  │
└──────────────────────────────────┘
```

**ВАЖНО:** Не казваме защо е rejected:
- ✅ Не казваме "GPS извън България"  
- ✅ Не казваме "Твърде стара снимка"
- ✅ Не казваме "Няма EXIF данни"
- ✅ Само общо съобщение за всички случаи

## Configuration

```typescript
// src/utils/exif-validator.ts

export const EXIF_CONFIG = {
  MAX_IMAGE_AGE_DAYS: 30,
  MIN_IMAGE_AGE_SECONDS: 5,
  REQUIRE_GPS_FOR_RATINGS: false,
  REQUIRE_BULGARIA_LOCATION: true,    // 🇧🇬 MANDATORY
  TRUST_SCORE_MINIMUM: 60,
  BYPASS_TIERS: ['premium'],
};

const BULGARIA_BOUNDS = {
  minLat: 41.2,
  maxLat: 44.2,
  minLng: 22.3,
  maxLng: 28.6,
};
```

## Rejection Flow

```
Image Selected
    ↓
Extract GPS
    ↓
Has GPS? ────No────→ Continue other checks
    │
   Yes
    ↓
Check Location
    ↓
In Bulgaria? ────No────→ INSTANT REJECT ❌
    │                    Trust Score = 0
   Yes                   Reason: LOCATION_OUTSIDE_BULGARIA
    ↓                    Show generic modal
Continue validation
    ↓
Calculate score
    ↓
Pass/Fail
```

## Testing Scenarios

### Test 1: Valid Bulgarian Photo ✅
```
📍 GPS: Sofia (42.6977° N, 23.3219° E)
📅 Age: 2 days
📱 Device: iPhone 14 Pro
🎯 Result: APPROVED (trust ~80-90%)
```

### Test 2: Photo from Greece ❌
```
📍 GPS: Athens (37.9838° N, 23.7275° E) 
📅 Age: 1 day
📱 Device: iPhone 14 Pro
🎯 Result: REJECTED (location outside Bulgaria)
Modal: "Анти спам филтъра не хареса това изображение..."
```

### Test 3: Photo from Serbia ❌
```
📍 GPS: Belgrade (44.7866° N, 20.4489° E)
📅 Age: Fresh
📱 Device: Samsung S21
🎯 Result: REJECTED (location outside Bulgaria)
Modal: Generic message (no GPS details shown)
```

### Test 4: Screenshot (No GPS) ❌
```
📍 GPS: None
📅 Age: Unknown
📱 Device: None
🎯 Result: REJECTED (no EXIF data)
Modal: Generic message
```

### Test 5: Premium User 🌟
```
📍 GPS: Anywhere in the world
📅 Age: Any
📱 Device: Any
🎯 Result: APPROVED (100%) - Bypass all checks
```

## Privacy & Security

### What We Check:
- ✅ GPS coordinates (only to verify Bulgaria)
- ✅ Timestamp
- ✅ Device make/model
- ✅ Camera settings

### What We DON'T Show Users:
- ❌ Specific rejection reason
- ❌ GPS coordinates
- ❌ Location name
- ❌ Trust score details
- ❌ Technical EXIF data

### Why Generic Message?
1. **Security** - Don't reveal how the filter works
2. **Abuse Prevention** - Can't game the system if you don't know the rules
3. **User-Friendly** - Simple, non-technical message
4. **Trust** - "We're protecting you" messaging

## Bulgaria Cities (Reference)

### Major Cities (All Should Pass):
```
София     → 42.6977° N, 23.3219° E ✅
Пловдив   → 42.1354° N, 24.7453° E ✅
Варна     → 43.2141° N, 27.9147° E ✅
Бургас    → 42.5048° N, 27.4626° E ✅
Русе      → 43.8564° N, 25.9656° E ✅
Стара Загора → 42.4258° N, 25.6342° E ✅
Плевен    → 43.4170° N, 24.6167° E ✅
Благоевград → 42.0116° N, 23.0942° E ✅
```

### Neighboring Countries (Should Fail):
```
Greece    → Outside bounds ❌
Serbia    → Outside bounds ❌
Romania   → Outside bounds ❌
Macedonia → Outside bounds ❌
Turkey    → Outside bounds ❌
```

## Implementation Details

### Location Check Function:
```typescript
export function isLocationInBulgaria(lat: number, lng: number): boolean {
  return (
    lat >= BULGARIA_BOUNDS.minLat &&
    lat <= BULGARIA_BOUNDS.maxLat &&
    lng >= BULGARIA_BOUNDS.minLng &&
    lng <= BULGARIA_BOUNDS.maxLng
  );
}
```

### Validation Logic:
```typescript
if (exifData.gpsLatitude && exifData.gpsLongitude) {
  const inBulgaria = isLocationInBulgaria(
    exifData.gpsLatitude, 
    exifData.gpsLongitude
  );
  
  if (REQUIRE_BULGARIA_LOCATION && !inBulgaria) {
    // Hard rejection - no points, instant fail
    result.verdict = 'REJECTED';
    result.reason = 'LOCATION_OUTSIDE_BULGARIA';
    result.trustScore = 0;
    return result; // Early return
  }
}
```

## Analytics Tracking

Every rejection is logged internally:
```typescript
logExifValidation(userId, {
  verdict: 'REJECTED',
  reason: 'LOCATION_OUTSIDE_BULGARIA',
  trustScore: 0,
  metadata: { lat: 37.98, lng: 23.72 } // Athens
});
```

This helps track:
- How many users try to upload foreign photos
- Common rejection patterns
- Abuse attempts
- Filter effectiveness

## Modal Design

### Visual Appearance:
```
┌─────────────────────────────────────┐
│                                     │
│            ┌─────────┐              │
│            │  🛡️     │              │
│            └─────────┘              │
│                                     │
│        Анти-спам филтър             │
│                                     │
│   Анти спам филтъра не хареса       │
│   това изображение. Не се сърдете,  │
│   той е тук за да ви предпази от    │
│   лъжлива информация.               │
│                                     │
│   ┌─────────────────────────────┐   │
│   │        Разбрах              │   │
│   └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

**Features:**
- ✅ Orange shield icon (protection theme)
- ✅ Friendly but firm message
- ✅ No technical details
- ✅ Single "Разбрах" button
- ✅ Centered, rounded modal
- ✅ Semi-transparent backdrop

## Backend Sync (Future)

When backend is implemented, we can:
1. Store GPS coordinates for analytics
2. Build heatmap of rejection attempts
3. Identify suspicious users
4. Adjust boundaries dynamically
5. Add more sophisticated geo-fencing

## Limitations

### Current:
- ⚠️ No photos without GPS data (even if valid)
  - Solution: Allow if other factors are strong
- ⚠️ Rigid rectangular bounds
  - Bulgaria's actual borders are more complex
- ⚠️ No altitude check (can be spoofed)

### Future Improvements:
1. **Precise Borders** - Use polygon boundaries instead of rectangle
2. **GPS Spoofing Detection** - Check altitude, timestamp correlation
3. **Network Location** - Cross-reference with IP geolocation
4. **ML Classification** - Detect Bulgaria landmarks in image
5. **Trusted Devices** - Whitelist verified user devices

## Premium Benefits

Premium users skip ALL checks:
```typescript
if (userTier === 'premium') {
  return {
    isValid: true,
    trustScore: 100,
    verdict: 'APPROVED',
    reason: 'PREMIUM_BYPASS'
  };
}
```

**Premium perks:**
- ✅ Upload from anywhere in the world
- ✅ No GPS required
- ✅ No timestamp checks
- ✅ No device verification
- ✅ Instant approval

## Success Metrics

Track these KPIs:
- **Rejection Rate** - % of images rejected
- **Bulgaria Pass Rate** - % with valid BG GPS
- **Foreign Attempts** - # of non-BG uploads blocked
- **Premium Conversions** - Users upgrading after rejection
- **False Positives** - Valid images incorrectly rejected

## Summary

✅ **Bulgaria location filter** - Only BG photos allowed
✅ **Generic rejection message** - No details leaked
✅ **Custom modal UI** - Beautiful, friendly design
✅ **Premium bypass** - VIP experience
✅ **Analytics logging** - Track abuse patterns
✅ **Privacy-focused** - Don't reveal filter logic

🎯 **Goal:** Protect users from fake reviews while maintaining positive UX!
