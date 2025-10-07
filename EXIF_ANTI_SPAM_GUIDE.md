# EXIF Anti-Spam System 🛡️

## Overview
The EXIF validation system automatically verifies images uploaded for product reviews to prevent spam and fake reviews. It analyzes photo metadata to ensure images are authentic and recently taken.

## How It Works

### 1. Image Validation Flow
```
User picks image → EXIF extraction → Validation rules → Trust score → Allow/Reject
```

### 2. Validation Checks

#### Device Verification (30 points)
- Checks if photo contains device manufacturer (e.g., "Apple", "Samsung")
- Verifies if photo came from user's current device
- Missing device info = suspicious

#### Timestamp Verification (40 points)
- Checks when photo was taken
- Rejects images < 5 seconds old (likely screenshots)
- Rejects images > 30 days old (too old, want fresh reviews)
- Accepts recent photos (0-30 days)

#### GPS Data (20 points)
- Bonus points if GPS coordinates are present
- Not required but increases trust score

#### Camera Technical Data (10 points)
- Checks for professional camera metadata
- ISO, exposure time, f-number, etc.
- Indicates real camera photo vs downloaded image

### 3. Trust Score System
- **0-100 scale**
- Minimum required: **60%** to pass
- 40-59% = "Suspicious" (rejected with warning)
- 0-39% = "Rejected" (blocked)
- 60-100% = "Approved" (allowed)

### 4. Verdict Types

| Verdict | Description | Action |
|---------|-------------|--------|
| ✅ APPROVED | Trust score ≥60%, image is valid | Allow post |
| ⚠️ SUSPICIOUS | Trust score 40-59% | Reject with suggestion |
| ❌ REJECTED | Trust score <40% or no EXIF | Block and suggest camera |

## User Experience

### For Free Users
1. **Pick Image from Library** → Validates EXIF → Shows result
2. **Take Photo with Camera** → Auto-validates → Usually passes
3. If rejected: Shows reason and suggests taking new photo

### For Premium Users
- ✨ **Bypass all checks** automatically
- No EXIF validation required
- No trust score displayed

## Common Rejection Reasons

### "Няма EXIF данни"
- Image is screenshot
- Image was edited/processed
- Image downloaded from internet
- **Solution**: Take fresh photo with camera

### "Снимката е твърде нова"
- Photo taken < 5 seconds ago
- Likely a screenshot of another image
- **Solution**: Wait 5+ seconds or take real photo

### "Снимката е твърде стара"
- Photo older than 30 days
- Want fresh product reviews
- **Solution**: Take new photo of product

### "Device mismatch"
- Photo from different phone
- Transferred from another device
- **Solution**: Take photo with current phone

## Configuration

Edit `src/utils/exif-validator.ts`:

```typescript
export const EXIF_CONFIG = {
  MAX_IMAGE_AGE_DAYS: 30,        // How old photos can be
  MIN_IMAGE_AGE_SECONDS: 5,      // Prevent screenshots
  REQUIRE_GPS_FOR_RATINGS: false, // Require GPS data
  TRUST_SCORE_MINIMUM: 60,       // Min score to pass
  BYPASS_TIERS: ['premium'],     // Which tiers bypass
};
```

## Analytics & Logging

Every validation is logged:
```typescript
logExifValidation(userId, result, 'review');
```

Logs include:
- User ID
- Action type (review/comment/post)
- Verdict (APPROVED/SUSPICIOUS/REJECTED)
- Trust score
- Rejection reason
- Timestamp

## API Integration

The system works **offline-first**:
- Validation happens locally (no API call needed)
- Results stored with post in Zustand
- Can sync to backend later for analytics

## Testing the System

### Test Case 1: Valid Photo
1. Open camera on phone
2. Take photo of real product
3. Upload to review
4. **Expected**: ✅ Approved, trust score 70-100%

### Test Case 2: Screenshot
1. Take screenshot of product image
2. Try to upload as review
3. **Expected**: ❌ Rejected, "Няма EXIF данни"

### Test Case 3: Old Photo
1. Try uploading photo from 2+ months ago
2. **Expected**: ⚠️ Suspicious or ❌ Rejected, "Твърде стара"

### Test Case 4: Premium User
1. Switch user tier to 'premium'
2. Upload any image (even screenshot)
3. **Expected**: ✅ Approved automatically, 100% trust

## Integration Points

### FeedScreen.tsx
- `handlePickImageForReview()` - Validates library images
- `handleTakePhotoForReview()` - Validates camera photos
- Shows validation result in UI
- Displays trust score for non-premium users

### Components
- Image preview with validation badge
- "Pick Image" and "Take Photo" buttons
- Validation loading state
- Trust score indicator

## Future Enhancements

### Possible Improvements:
1. **GPS Verification** - Verify review location matches store location
2. **Face Detection** - Ensure product photo (not person selfie)
3. **Duplicate Detection** - Check if image used in multiple reviews
4. **ML-based Classification** - AI detection of stock photos
5. **Blockchain** - Store image hashes on-chain for verification
6. **Backend Sync** - Store EXIF data in database for analytics

## Privacy Notice

⚠️ **What data we collect:**
- Device make/model (from EXIF)
- Photo timestamp
- GPS coordinates (if present in photo)
- Image dimensions
- Camera settings

❌ **What we DON'T collect:**
- Actual photo pixels
- User's current location
- Personal information

All EXIF data is used solely for spam prevention and not shared with third parties.

## Troubleshooting

### Image keeps getting rejected
- Ensure taking NEW photos with camera app
- Check device time/date is correct
- Try disabling image filters/editing
- Contact support to upgrade to Premium

### Camera not working
- Check camera permissions in Settings
- Restart app
- Use "Pick Image" as alternative

### Validation taking too long
- Large images may take 2-3 seconds
- Check device performance
- Image processing is CPU-intensive

## Support

For issues or questions:
1. Check if user is Premium (bypasses checks)
2. Review console logs: `[EXIF]` prefix
3. Check `exifValidationResult` state
4. Contact backend team for database sync issues
