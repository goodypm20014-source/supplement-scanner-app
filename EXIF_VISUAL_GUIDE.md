# EXIF Anti-Spam System - Visual Overview

## System Architecture

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                    SUPPLEMENT REVIEW APP                      ┃
┃                     (React Native + Expo)                     ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
                               │
                               ▼
              ┌────────────────────────────────┐
              │      FeedScreen.tsx            │
              │  (Create Supplement Review)    │
              └────────┬──────────┬────────────┘
                       │          │
            ┌──────────┘          └──────────┐
            │                                 │
            ▼                                 ▼
   ┌─────────────────┐            ┌─────────────────┐
   │ Pick from       │            │ Take Photo      │
   │ Gallery         │            │ with Camera     │
   └────────┬────────┘            └────────┬────────┘
            │                                 │
            └──────────┬──────────────────────┘
                       │
                       ▼
          ┌─────────────────────────┐
          │ Image Selected (URI)    │
          └─────────────┬───────────┘
                        │
                        ▼
         ╔══════════════════════════════╗
         ║  validateImageForReview()    ║
         ║  (exif-validator.ts)         ║
         ╚══════════════╤═══════════════╝
                        │
                        ▼
         ┌──────────────────────────────┐
         │  Check User Tier             │
         │  ├─ Premium? → Bypass ✅     │
         │  └─ Free/Guest? → Validate   │
         └──────────────┬───────────────┘
                        │
                        ▼
         ┌──────────────────────────────┐
         │  extractExifData(imageUri)   │
         │  └─ Device make/model        │
         │  └─ Timestamp                │
         │  └─ GPS coordinates          │
         │  └─ Camera settings          │
         └──────────────┬───────────────┘
                        │
                        ▼
         ╔══════════════════════════════╗
         ║   validateExifData()         ║
         ║                              ║
         ║   ┌─────────────────────┐   ║
         ║   │ Device Check (30pt) │   ║
         ║   │ • Has make/model?   │   ║
         ║   │ • Matches user's?   │   ║
         ║   └─────────────────────┘   ║
         ║                              ║
         ║   ┌─────────────────────┐   ║
         ║   │ Time Check (40pt)   │   ║
         ║   │ • Not instant?      │   ║
         ║   │ • Not too old?      │   ║
         ║   │ • 0-30 days range?  │   ║
         ║   └─────────────────────┘   ║
         ║                              ║
         ║   ┌─────────────────────┐   ║
         ║   │ GPS Check (20pt)    │   ║
         ║   │ • Has coordinates?  │   ║
         ║   └─────────────────────┘   ║
         ║                              ║
         ║   ┌─────────────────────┐   ║
         ║   │ Camera Check (10pt) │   ║
         ║   │ • ISO, f-stop, etc? │   ║
         ║   └─────────────────────┘   ║
         ║                              ║
         ║   Total Score: 0-100         ║
         ╚══════════════╤═══════════════╝
                        │
                        ▼
         ┌──────────────────────────────┐
         │  Trust Score Evaluation      │
         │  ├─ Score ≥60 → APPROVED ✅  │
         │  ├─ Score 40-59 → SUSPICIOUS │
         │  └─ Score <40 → REJECTED ❌  │
         └──────────────┬───────────────┘
                        │
            ┌───────────┴───────────┐
            │                       │
            ▼                       ▼
    ┌───────────────┐       ┌──────────────┐
    │   APPROVED    │       │   REJECTED   │
    │   ✅ Allow    │       │   ❌ Block   │
    └───────┬───────┘       └──────┬───────┘
            │                      │
            ▼                      ▼
    ┌───────────────┐      ┌────────────────┐
    │ Show Success  │      │ Show Alert     │
    │ Trust: 80%    │      │ + Suggest      │
    │ Add to Review │      │ Take New Photo │
    └───────┬───────┘      └────────────────┘
            │
            ▼
    ┌───────────────┐
    │ User Posts    │
    │ Review with   │
    │ Image         │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ Store in      │
    │ Zustand       │
    │ (Offline)     │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │ Sync to       │
    │ Backend API   │
    │ (if online)   │
    └───────────────┘
```

## UI Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   Feed Screen                           │
│  [➕ Create Review Button]                              │
└─────────────────────┬───────────────────────────────────┘
                      │ tap
                      ▼
┌─────────────────────────────────────────────────────────┐
│              Create Review Modal                        │
│                                                         │
│  Post Type: [Supplement] [Text]                         │
│                                                         │
│  Supplement Name: [____________]                        │
│  Brand: [____________]                                  │
│  Rating: ⭐⭐⭐⭐⭐                                      │
│  Category: [Vitamins] [Protein] [...]                   │
│                                                         │
│  ┌───────────────────────────────────────┐             │
│  │  Image Upload Section                 │             │
│  │                                       │             │
│  │  [📷 Take Photo] [🖼️ Pick Image]     │             │
│  │                                       │             │
│  │  💡 Images are auto-verified          │             │
│  └───────────────────────────────────────┘             │
│                                                         │
│  Review: [________________________________]            │
│                                                         │
│  [Publish Button]                                       │
└─────────────────────┬───────────────────────────────────┘
                      │ tap image picker
                      ▼
┌─────────────────────────────────────────────────────────┐
│           Image Picker / Camera                         │
└─────────────────────┬───────────────────────────────────┘
                      │ image selected
                      ▼
┌─────────────────────────────────────────────────────────┐
│           Validating...                                 │
│           [⏳ Loading Spinner]                          │
│           "Проверява се снимката..."                    │
└─────────────────────┬───────────────────────────────────┘
                      │ (1-2 seconds)
                      ▼
            ┌─────────┴─────────┐
            │                   │
            ▼                   ▼
┌───────────────────┐   ┌──────────────────┐
│  ✅ APPROVED      │   │  ❌ REJECTED     │
└─────────┬─────────┘   └────────┬─────────┘
          │                      │
          ▼                      ▼
┌─────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────┐                  │
│  │  [Image Preview]                 │                  │
│  │                                  │                  │
│  │  Trust Score: 85%                │     Alert:       │
│  │  ✅ Valid Photo                  │  ❌ Rejected     │
│  │                                  │  No EXIF data    │
│  │        [❌ Remove]               │                  │
│  └──────────────────────────────────┘  [Cancel] [📷]   │
│                                                         │
│  Review can now be published                            │
└─────────────────────────────────────────────────────────┘
```

## Validation Decision Tree

```
                        [User Picks Image]
                               │
                               ▼
                        ┌──────────────┐
                        │ Check Tier?  │
                        └──────┬───────┘
                               │
                   ┌───────────┴───────────┐
                   │                       │
                   ▼                       ▼
            ┌──────────┐           ┌────────────┐
            │ Premium? │           │ Free/Guest │
            └─────┬────┘           └─────┬──────┘
                  │                      │
                  ▼                      ▼
            ┌──────────┐         ┌────────────────┐
            │ BYPASS ✅│         │ Extract EXIF   │
            │ 100%     │         └────────┬───────┘
            └─────┬────┘                  │
                  │                       ▼
                  │              ┌─────────────────┐
                  │              │ Has EXIF Data?  │
                  │              └────────┬────────┘
                  │                       │
                  │              ┌────────┴────────┐
                  │              │                 │
                  │              ▼                 ▼
                  │         ┌────────┐        ┌───────┐
                  │         │  YES   │        │  NO   │
                  │         └───┬────┘        └───┬───┘
                  │             │                 │
                  │             ▼                 ▼
                  │    ┌────────────────┐   ┌──────────┐
                  │    │ Calculate      │   │ REJECT ❌│
                  │    │ Trust Score    │   │ Score: 0 │
                  │    └────────┬───────┘   └──────────┘
                  │             │
                  │             ▼
                  │    ┌────────────────┐
                  │    │ Device: 0-40   │
                  │    │ Time: 0-40     │
                  │    │ GPS: 0-20      │
                  │    │ Camera: 0-10   │
                  │    └────────┬───────┘
                  │             │
                  │             ▼
                  │    ┌────────────────┐
                  │    │ Total Score    │
                  │    └────────┬───────┘
                  │             │
                  │    ┌────────┴────────┐
                  │    │                 │
                  │    ▼                 ▼
                  │ ┌──────┐         ┌──────┐
                  │ │ ≥60  │         │ <60  │
                  │ └──┬───┘         └──┬───┘
                  │    │                │
                  │    ▼                ▼
                  │ ┌──────┐         ┌──────┐
                  │ │PASS✅│         │FAIL❌│
                  │ └──┬───┘         └──┬───┘
                  │    │                │
                  └────┴────────────────┘
                       │
                       ▼
                ┌─────────────┐
                │ Show Result │
                └─────────────┘
```

## Score Breakdown Example

### Example 1: Perfect Camera Photo
```
┌─────────────────────────────────────┐
│ iPhone 14 Pro Camera Photo          │
├─────────────────────────────────────┤
│ Device: Apple iPhone 14 Pro  ✅ 40  │
│ Time: 2 days ago              ✅ 40  │
│ GPS: Present                  ✅ 20  │
│ Camera: ISO 100, f/1.8        ✅ 10  │
├─────────────────────────────────────┤
│ Total Score: 110/100 → 100%   ✅    │
│ Verdict: APPROVED                   │
└─────────────────────────────────────┘
```

### Example 2: Screenshot
```
┌─────────────────────────────────────┐
│ Screenshot from Web                 │
├─────────────────────────────────────┤
│ Device: None                  ❌ 0   │
│ Time: None                    ❌ 0   │
│ GPS: None                     ❌ 0   │
│ Camera: None                  ❌ 0   │
├─────────────────────────────────────┤
│ Total Score: 0/100 → 0%        ❌    │
│ Verdict: REJECTED                   │
│ Reason: No EXIF data                │
└─────────────────────────────────────┘
```

### Example 3: Old Photo
```
┌─────────────────────────────────────┐
│ Samsung Photo from 45 Days Ago      │
├─────────────────────────────────────┤
│ Device: Samsung Galaxy S21    ✅ 30  │
│ Time: 45 days ago (>30)       ❌ 0   │
│ GPS: Present                  ✅ 20  │
│ Camera: Present               ✅ 10  │
├─────────────────────────────────────┤
│ Total Score: 60/100 → 60%      ⚠️    │
│ Verdict: SUSPICIOUS                 │
│ Reason: Too old                     │
└─────────────────────────────────────┘
```

### Example 4: Premium User
```
┌─────────────────────────────────────┐
│ Premium User - Any Image            │
├─────────────────────────────────────┤
│ Validation: BYPASSED          ⭐ 100 │
├─────────────────────────────────────┤
│ Total Score: 100/100 → 100%    ✅    │
│ Verdict: APPROVED (Auto)            │
│ No checks performed                 │
└─────────────────────────────────────┘
```

## Component Breakdown

```
FeedScreen.tsx
├── State Management
│   ├── newPostImage (image URI)
│   ├── exifValidationResult (validation data)
│   └── isValidatingImage (loading state)
│
├── Functions
│   ├── handlePickImageForReview()
│   │   └── Launches gallery → validates → sets image
│   ├── handleTakePhotoForReview()
│   │   └── Launches camera → validates → sets image
│   └── handleCreatePost()
│       └── Creates post with validated image
│
└── UI Components
    ├── Image Picker Buttons
    │   ├── [Pick Image] button
    │   └── [Take Photo] button
    ├── Image Preview
    │   ├── Thumbnail
    │   ├── Trust score badge
    │   └── Remove button
    └── Validation Feedback
        ├── Loading spinner
        ├── Success alert
        └── Error alert

exif-validator.ts
├── Configuration (EXIF_CONFIG)
│   ├── MAX_IMAGE_AGE_DAYS
│   ├── MIN_IMAGE_AGE_SECONDS
│   ├── TRUST_SCORE_MINIMUM
│   └── BYPASS_TIERS
│
├── Core Functions
│   ├── extractExifData(uri)
│   │   └── Reads image metadata
│   ├── validateExifData(exif, tier)
│   │   └── Calculates trust score
│   └── validateImageForReview(uri, tier)
│       └── Main entry point
│
└── Helper Functions
    ├── showExifValidationAlert()
    ├── getReasonText()
    └── logExifValidation()
```

## Data Flow

```
User Action → Component State → Validation Logic → Result Storage → UI Update

[Image Selected]
      ↓
  imageUri
      ↓
[validateImageForReview(uri, tier)]
      ↓
  Extract EXIF
      ↓
  Calculate Score
      ↓
  { isValid, trustScore, verdict, warnings, errors }
      ↓
  setExifValidationResult(result)
      ↓
  if (allowed) → setNewPostImage(uri)
      ↓
  Show Alert
      ↓
  [Image Preview with Badge]
      ↓
  User Publishes
      ↓
  Post Created with imageUri
      ↓
  Stored in Zustand
      ↓
  Synced to Backend (if online)
```

## Error Handling Flow

```
Try Pick Image
    │
    ├─ Permission Denied
    │     └─→ Show Alert: "Need Permission"
    │
    ├─ User Canceled
    │     └─→ Silent (no action)
    │
    ├─ Image Selected
    │     │
    │     ├─ Validation Error
    │     │     └─→ Show Alert: "Processing Failed"
    │     │
    │     ├─ No EXIF Data
    │     │     └─→ Alert: "Screenshot detected"
    │     │             [Cancel] [Take New Photo]
    │     │
    │     ├─ Low Trust Score
    │     │     └─→ Alert: "Suspicious image"
    │     │             Show warnings + suggestions
    │     │
    │     └─ Validation Passed
    │           └─→ Show Success
    │                 Add to review
    │
    └─ Unknown Error
          └─→ Console.error + Generic Alert
```

---

## Summary

This EXIF anti-spam system provides:
- ✅ Automatic image validation
- ✅ Multi-factor trust scoring
- ✅ Premium tier benefits
- ✅ User-friendly feedback
- ✅ Spam prevention
- ✅ Analytics tracking

All integrated seamlessly into the existing feed/review flow!
