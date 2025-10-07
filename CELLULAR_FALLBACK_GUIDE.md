# 📱 Cellular Network Fallback - Complete Guide

## Problem Solved

### Оригинален проблем:
Ако потребителят има **изключени GPS услуги**, той може да заобиколи филтъра като:
1. Изключи location services
2. Качи каквато и да е снимка (без GPS EXIF данни)
3. Филтърът не може да провери локацията

### Решение:
Ако **няма GPS данни** в EXIF, системата автоматично проверява **мобилния оператор** на устройството като fallback механизъм.

---

## Как работи Cellular Fallback?

### Логика:
```
Has GPS in EXIF?
    ├─ YES → Check if in Bulgaria (GPS coordinates)
    │         └─ Outside BG → REJECT
    │         └─ In BG → PASS (20 points)
    │
    └─ NO → Check mobile network
              ├─ Check ISO country code (bg)
              ├─ Check Mobile Country Code (284)
              └─ Check carrier name (Vivacom, A1, etc.)
                    └─ Not Bulgarian network → REJECT
                    └─ Bulgarian network → PASS (15 points)
```

---

## Bulgarian Mobile Network Detection

### 3-Layer Check:

#### 1️⃣ ISO Country Code (Most Reliable)
```typescript
const isoCode = await Cellular.getIsoCountryCodeAsync();
// Bulgaria: "bg"
```

**Примери:**
- ✅ `"bg"` → България
- ❌ `"gr"` → Гърция
- ❌ `"rs"` → Сърбия
- ❌ `"ro"` → Румъния

---

#### 2️⃣ Mobile Country Code (Backup)
```typescript
const mcc = await Cellular.getMobileCountryCodeAsync();
// Bulgaria: "284"
```

**World MCC Codes:**
- ✅ `"284"` → България
- ❌ `"202"` → Гърция
- ❌ `"220"` → Сърбия
- ❌ `"226"` → Румъния
- ❌ `"286"` → Турция

---

#### 3️⃣ Carrier Name (Final Fallback)
```typescript
const carrier = await Cellular.getCarrierNameAsync();
// Examples: "Vivacom", "A1 Bulgaria", "Yettel"
```

**Known Bulgarian Carriers:**
- ✅ Vivacom
- ✅ A1 Bulgaria
- ✅ Yettel (formerly Telenor)
- ✅ M-Tel (Mtel)
- ✅ Globul
- ✅ Max Telecom

---

## Complete Validation Flow

```
┌─────────────────────────────────────┐
│ User picks image                    │
└───────────────┬─────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Premium user?                       │
├─────────────────────────────────────┤
│ YES → ✅ Instant Approve (100%)     │
│ NO  → Continue validation           │
└───────────────┬─────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Extract EXIF                        │
└───────────────┬─────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Has EXIF data?                      │
├─────────────────────────────────────┤
│ NO → ❌ REJECT (screenshot)         │
│ YES → Continue                      │
└───────────────┬─────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Check Device & Timestamp            │
│ (Standard EXIF checks)              │
└───────────────┬─────────────────────┘
                │
                ▼
┌─────────────────────────────────────┐
│ Has GPS in EXIF?                    │
└───────┬─────────────────┬───────────┘
        │                 │
       YES               NO
        │                 │
        ▼                 ▼
┌──────────────┐  ┌──────────────────┐
│ GPS Location │  │ Cellular Network │
│ Check        │  │ Fallback         │
└──────┬───────┘  └──────┬───────────┘
       │                 │
       ▼                 ▼
┌──────────────┐  ┌──────────────────┐
│ In Bulgaria? │  │ Check ISO Code   │
└──────┬───────┘  │ → "bg"?          │
       │          └──────┬───────────┘
       │                 │
       │                 ▼
       │          ┌──────────────────┐
       │          │ Check MCC        │
       │          │ → "284"?         │
       │          └──────┬───────────┘
       │                 │
       │                 ▼
       │          ┌──────────────────┐
       │          │ Check Carrier    │
       │          │ → BG operator?   │
       │          └──────┬───────────┘
       │                 │
       └────────┬────────┘
                │
         ┌──────┴──────┐
        YES            NO
         │              │
         ▼              ▼
    ✅ PASS        ❌ REJECT
```

---

## Example Scenarios

### ✅ Scenario 1: Valid GPS + Bulgaria
```
User: Takes camera photo in Sofia
GPS: 42.6977°N, 23.3219°E
Cellular: Vivacom (optional, not checked)
    ↓
GPS is in Bulgaria
    ↓
✅ APPROVED
Score: +20 points (GPS)
Message: "✅ GPS локация: България"
```

---

### ✅ Scenario 2: No GPS + Bulgarian Network
```
User: GPS disabled on phone
GPS in EXIF: None
Cellular: A1 Bulgaria
ISO Code: "bg"
MCC: "284"
    ↓
No GPS → Check cellular
    ↓
Bulgarian network detected
    ↓
✅ APPROVED
Score: +15 points (Cellular, less than GPS)
Message: "✅ Българска мобилна мрежа"
```

---

### ❌ Scenario 3: No GPS + Foreign Network
```
User: Roaming in Greece with Greek SIM
GPS in EXIF: None
Cellular: Vodafone Greece
ISO Code: "gr"
MCC: "202"
    ↓
No GPS → Check cellular
    ↓
Not Bulgarian network
    ↓
❌ REJECTED
Score: 0
Reason: NOT_BULGARIAN_NETWORK
Modal: "Анти спам филтъра не хареса това изображение..."
```

---

### ❌ Scenario 4: No GPS + Airplane Mode
```
User: Airplane mode ON
GPS in EXIF: None
Cellular: No network available
ISO Code: null
MCC: null
Carrier: null
    ↓
No GPS → Check cellular
    ↓
Cellular check returns false
    ↓
❌ REJECTED
Score: 0
Reason: NOT_BULGARIAN_NETWORK
```

---

### ✅ Scenario 5: GPS Abroad + Bulgarian SIM
```
User: Traveling in Greece with Bulgarian SIM
GPS: 37.98°N, 23.72°E (Athens)
Cellular: Vivacom (roaming)
    ↓
GPS is OUTSIDE Bulgaria
    ↓
❌ REJECTED (GPS takes priority)
Score: 0
Reason: LOCATION_OUTSIDE_BULGARIA

Note: GPS is more reliable than cellular,
so if GPS shows abroad, we reject even if
using Bulgarian SIM (could be roaming).
```

---

## Score System

### GPS vs Cellular Points:

| Verification Method | Points | Reliability |
|---------------------|--------|-------------|
| GPS in Bulgaria | 20 | ⭐⭐⭐⭐⭐ Most reliable |
| Bulgarian cellular | 15 | ⭐⭐⭐⭐ Good fallback |
| No verification | 0 | ❌ Rejected |

**Why less points for cellular?**
- Cellular can be roaming (BG SIM abroad)
- GPS is physically verifiable
- Cellular can be spoofed easier
- GPS is more precise geolocation

---

## Edge Cases

### 1️⃣ Dual SIM Phone
```
Primary SIM: Bulgarian (Vivacom)
Secondary SIM: Greek (Cosmote)

Result: Checks PRIMARY/active SIM only
→ Will detect Bulgarian network ✅
```

### 2️⃣ Roaming
```
Bulgarian SIM roaming in Greece

Scenario A: GPS in EXIF
→ GPS shows Greece
→ ❌ REJECT (GPS priority)

Scenario B: No GPS in EXIF
→ Cellular shows Bulgarian SIM
→ ✅ PASS (can't detect roaming via cellular API)
```

### 3️⃣ VPN
```
Using VPN to fake location

GPS in EXIF: Still shows real location ✅
Cellular: Still shows real network ✅

VPN only affects IP, not GPS/Cellular
→ Can't bypass with VPN
```

### 4️⃣ WiFi Only (No SIM)
```
iPad/Tablet without cellular

GPS: May or may not have
Cellular: Always returns null

If no GPS → ❌ REJECT
(Can't verify location)
```

---

## Permissions Required

### Android:
```xml
<!-- AndroidManifest.xml -->
<uses-permission android:name="android.permission.READ_PHONE_STATE" />
```

### iOS:
No additional permissions needed (cellular info is public)

---

## Privacy Considerations

### What we check:
- ✅ ISO country code (e.g., "bg")
- ✅ Mobile Country Code (e.g., "284")
- ✅ Carrier name (e.g., "Vivacom")

### What we DON'T check:
- ❌ Phone number
- ❌ IMEI/device ID
- ❌ Call logs
- ❌ SMS messages
- ❌ Contacts

### What we DON'T show to user:
- ❌ "Not on Bulgarian network"
- ❌ Network operator name
- ❌ ISO code or MCC
- ✅ Only generic: "Анти спам филтъра не хареса..."

---

## Testing Instructions

### Test 1: No GPS + Bulgarian SIM ✅
```
1. Settings → Privacy → Location Services → OFF
2. Ensure Bulgarian SIM card active
3. Take photo with camera
4. Try to upload for review

Expected: ✅ Should PASS
Message: "✅ Българска мобилна мрежа"
Score: +15 points
```

### Test 2: No GPS + Foreign SIM ❌
```
1. Location Services OFF
2. Insert foreign SIM (or use eSIM from abroad)
3. Try to upload photo

Expected: ❌ Should REJECT
Modal: Generic spam filter message
```

### Test 3: GPS ON + Bulgaria ✅
```
1. Location Services ON
2. Take photo in Bulgaria
3. Upload

Expected: ✅ Should PASS
Message: "✅ GPS локация: България"
Score: +20 points (GPS is preferred)
```

### Test 4: Airplane Mode ❌
```
1. Enable Airplane Mode
2. Location Services OFF
3. Try to upload

Expected: ❌ Should REJECT
(No GPS, no cellular available)
```

---

## Code Reference

### Key Functions:

```typescript
// Check if on Bulgarian mobile network
async function isBulgarianMobileNetwork(): Promise<boolean>

// Main validation (now async)
async function validateExifData(
  exifData: ExifData | null,
  userTier: 'guest' | 'free' | 'premium'
): Promise<ExifValidationResult>
```

### Configuration:

```typescript
const BULGARIA_MOBILE_OPERATORS = {
  isoCountryCode: 'bg',
  mobileCountryCode: '284',
  carriers: [
    'Vivacom',
    'A1 Bulgaria',
    'Yettel',
    'Telenor',
    'Globul',
    'M-Tel',
    'Max Telecom'
  ]
};
```

---

## Benefits

### Security:
1. ✅ Closes GPS loophole
2. ✅ Multi-layer verification
3. ✅ Harder to spoof both GPS AND cellular
4. ✅ Roaming protection (GPS takes priority)

### User Experience:
1. ✅ Works without GPS enabled
2. ✅ No extra user action needed
3. ✅ Transparent (user doesn't know it's checking cellular)
4. ✅ Same generic message for all rejections

### Compliance:
1. ✅ Only Bulgaria reviews allowed
2. ✅ No workaround via GPS disable
3. ✅ Premium users still bypassed
4. ✅ Privacy-friendly (minimal data collection)

---

## Limitations

### Current:
- ⚠️ Roaming detection not perfect (cellular API limitation)
- ⚠️ WiFi-only devices will fail (no SIM)
- ⚠️ Dual SIM: only checks active SIM

### Can't Prevent:
- ❌ Bulgarian SIM used abroad (if GPS disabled)
- ❌ Carrier name spoofing (requires root/jailbreak)
- ❌ Physical location changes after photo taken

### Future Improvements:
1. **IP Geolocation Cross-Check** - Verify cellular matches IP
2. **Network Latency Test** - Ping Bulgarian servers
3. **Timezone Verification** - Check if timezone = EET/EEST
4. **ML Location Detection** - Recognize Bulgarian landmarks in photo

---

## Summary

✅ **GPS Loophole Closed**
- Can't bypass by disabling location services
- Cellular network check as automatic fallback
- Multi-layer verification (ISO, MCC, Carrier)

✅ **Privacy Protected**
- Don't reveal checking cellular
- Generic rejection message
- Minimal data collection

✅ **User Friendly**
- Works transparently
- No extra permissions needed (iOS)
- No user configuration required

🎯 **Result:** Robust anti-spam system that can't be easily bypassed!
