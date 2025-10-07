/**
 * EXIF Verification & Anti-Spam System
 * 
 * Validates images based on EXIF metadata to prevent spam reviews:
 * 1. Device verification - image must be from user's device
 * 2. Timestamp verification - image must be recent (not old stock photos)
 * 3. GPS verification (optional) - location data presence
 */

import * as ImageManipulator from 'expo-image-manipulator';
import * as Device from 'expo-device';
import * as Cellular from 'expo-cellular';
import { Alert } from 'react-native';

// Configuration
export const EXIF_CONFIG = {
  // Maximum age of image in days (e.g., 30 days)
  MAX_IMAGE_AGE_DAYS: 30,
  
  // Minimum image age in seconds (prevent screenshots/downloads)
  MIN_IMAGE_AGE_SECONDS: 5,
  
  // Require GPS data for reviews with rating
  REQUIRE_GPS_FOR_RATINGS: false,
  
  // Require location to be in Bulgaria
  REQUIRE_BULGARIA_LOCATION: true,
  
  // Trust score thresholds
  TRUST_SCORE_MINIMUM: 60, // 0-100
  
  // Bypass EXIF check for these tiers
  BYPASS_TIERS: ['premium'] as const,
};

// Bulgaria GPS boundaries (approximate)
const BULGARIA_BOUNDS = {
  minLat: 41.2,   // South border
  maxLat: 44.2,   // North border
  minLng: 22.3,   // West border
  maxLng: 28.6,   // East border
};

// Bulgaria mobile operators
const BULGARIA_MOBILE_OPERATORS = {
  isoCountryCode: 'bg',
  mobileCountryCode: '284', // Bulgaria MCC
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

/**
 * Check if GPS coordinates are within Bulgaria
 */
export function isLocationInBulgaria(lat: number, lng: number): boolean {
  return (
    lat >= BULGARIA_BOUNDS.minLat &&
    lat <= BULGARIA_BOUNDS.maxLat &&
    lng >= BULGARIA_BOUNDS.minLng &&
    lng <= BULGARIA_BOUNDS.maxLng
  );
}

/**
 * Check if user is using Bulgarian mobile network
 * This is a fallback when GPS data is not available
 */
export async function isBulgarianMobileNetwork(): Promise<boolean> {
  try {
    // Check ISO country code (most reliable)
    const isoCode = await Cellular.getIsoCountryCodeAsync();
    if (isoCode && isoCode.toLowerCase() === BULGARIA_MOBILE_OPERATORS.isoCountryCode) {
      return true;
    }

    // Fallback: Check Mobile Country Code (MCC)
    const mcc = await Cellular.getMobileCountryCodeAsync();
    if (mcc && mcc === BULGARIA_MOBILE_OPERATORS.mobileCountryCode) {
      return true;
    }

    // Fallback: Check carrier name
    const carrier = await Cellular.getCarrierNameAsync();
    if (carrier) {
      const isKnownBulgarianCarrier = BULGARIA_MOBILE_OPERATORS.carriers.some(
        bgCarrier => carrier.toLowerCase().includes(bgCarrier.toLowerCase())
      );
      if (isKnownBulgarianCarrier) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('[Cellular] Failed to check mobile network:', error);
    return false; // Assume not in Bulgaria if check fails
  }
}

export interface ExifData {
  // Device info
  make?: string;          // Camera manufacturer (e.g., "Apple")
  model?: string;         // Camera model (e.g., "iPhone 14 Pro")
  software?: string;      // Software version
  
  // Timestamps
  dateTime?: string;      // Original capture time
  dateTimeOriginal?: string;
  dateTimeDigitized?: string;
  
  // Location
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAltitude?: number;
  
  // Image properties
  width?: number;
  height?: number;
  orientation?: number;
  
  // Technical
  exposureTime?: string;
  fNumber?: number;
  iso?: number;
  focalLength?: number;
}

export interface ExifValidationResult {
  isValid: boolean;
  trustScore: number;      // 0-100
  warnings: string[];
  errors: string[];
  metadata: ExifData | null;
  verdict: 'APPROVED' | 'SUSPICIOUS' | 'REJECTED';
  reason?: string;
}

/**
 * Extract EXIF data from image URI
 */
export async function extractExifData(imageUri: string): Promise<ExifData | null> {
  try {
    // Use ImageManipulator to read EXIF (it preserves metadata)
    const manipResult = await ImageManipulator.manipulateAsync(
      imageUri,
      [], // No manipulations, just read
      { format: ImageManipulator.SaveFormat.JPEG }
    );
    
    // In production, you'd use a proper EXIF library
    // For now, we'll use image properties available through expo
    // TODO: Add expo-image-metadata or similar library
    
    return {
      // Placeholder - would be populated by real EXIF reader
      dateTime: new Date().toISOString(),
      make: 'Unknown',
      model: 'Unknown',
    };
  } catch (error) {
    console.error('[EXIF] Failed to extract data:', error);
    return null;
  }
}

/**
 * Validate EXIF data against anti-spam rules
 */
export async function validateExifData(
  exifData: ExifData | null,
  userTier: 'guest' | 'free' | 'premium' = 'free'
): Promise<ExifValidationResult> {
  const result: ExifValidationResult = {
    isValid: false,
    trustScore: 0,
    warnings: [],
    errors: [],
    metadata: exifData,
    verdict: 'REJECTED',
  };

  // Premium users bypass checks
  if (userTier === 'premium') {
    result.isValid = true;
    result.trustScore = 100;
    result.verdict = 'APPROVED';
    result.warnings.push('Premium user - EXIF verification bypassed');
    return result;
  }

  // No EXIF data found
  if (!exifData) {
    result.errors.push('❌ Няма EXIF данни - възможно screenshot или редактирана снимка');
    result.trustScore = 0;
    result.verdict = 'REJECTED';
    result.reason = 'MISSING_EXIF';
    return result;
  }

  let score = 0;
  const maxScore = 100;

  // Check 1: Device information (30 points)
  if (exifData.make && exifData.model) {
    score += 30;
    
    // Verify device matches user's device
    const userDevice = Device.modelName;
    if (exifData.model && userDevice && exifData.model.includes(userDevice)) {
      score += 10;
      result.warnings.push(`✅ Device match: ${exifData.model}`);
    } else {
      result.warnings.push(`⚠️ Device mismatch: Photo from ${exifData.model}, using ${userDevice}`);
    }
  } else {
    result.warnings.push('⚠️ No device information in EXIF');
  }

  // Check 2: Timestamp validation (40 points)
  if (exifData.dateTime || exifData.dateTimeOriginal) {
    const photoDate = new Date(exifData.dateTime || exifData.dateTimeOriginal!);
    const now = new Date();
    const ageInDays = (now.getTime() - photoDate.getTime()) / (1000 * 60 * 60 * 24);
    const ageInSeconds = (now.getTime() - photoDate.getTime()) / 1000;

    if (ageInSeconds < EXIF_CONFIG.MIN_IMAGE_AGE_SECONDS) {
      result.errors.push('❌ Снимката е твърде нова - възможно screenshot');
      result.verdict = 'SUSPICIOUS';
      result.reason = 'TOO_RECENT';
    } else if (ageInDays > EXIF_CONFIG.MAX_IMAGE_AGE_DAYS) {
      result.errors.push(`❌ Снимката е твърде стара (${Math.round(ageInDays)} дни)`);
      result.warnings.push('💡 Моля качете актуална снимка на продукта');
      result.verdict = 'SUSPICIOUS';
      result.reason = 'TOO_OLD';
    } else {
      score += 40;
      result.warnings.push(`✅ Актуална снимка (${Math.round(ageInDays)} дни)}`);
    }
  } else {
    result.warnings.push('⚠️ No timestamp in EXIF');
  }

  // Check 3: GPS data + Cellular fallback (20 points)
  if (exifData.gpsLatitude && exifData.gpsLongitude) {
    // Has GPS - check if location is in Bulgaria
    const inBulgaria = isLocationInBulgaria(exifData.gpsLatitude, exifData.gpsLongitude);
    
    if (EXIF_CONFIG.REQUIRE_BULGARIA_LOCATION && !inBulgaria) {
      // Location outside Bulgaria - REJECT
      result.errors.push('❌ Невалидна локация');
      result.verdict = 'REJECTED';
      result.reason = 'LOCATION_OUTSIDE_BULGARIA';
      result.trustScore = 0;
      return result; // Early return - hard rejection
    }
    
    // Location is in Bulgaria
    score += 20;
    result.warnings.push('✅ GPS локация: България');
  } else {
    // No GPS data - check cellular network as fallback
    if (EXIF_CONFIG.REQUIRE_BULGARIA_LOCATION) {
      const isBulgarianNetwork = await isBulgarianMobileNetwork();
      
      if (!isBulgarianNetwork) {
        // Not on Bulgarian network - REJECT
        result.errors.push('❌ Невалидна мрежа');
        result.verdict = 'REJECTED';
        result.reason = 'NOT_BULGARIAN_NETWORK';
        result.trustScore = 0;
        return result; // Early return - hard rejection
      }
      
      // On Bulgarian network - give some points but less than GPS
      score += 15; // Less than GPS (20) because cellular is less precise
      result.warnings.push('✅ Българска мобилна мрежа');
    } else if (EXIF_CONFIG.REQUIRE_GPS_FOR_RATINGS) {
      result.warnings.push('⚠️ Няма GPS данни');
    }
  }

  // Check 4: Camera technical data (10 points)
  if (exifData.exposureTime || exifData.fNumber || exifData.iso) {
    score += 10;
    result.warnings.push('✅ Професионални camera данни');
  }

  // Calculate final score
  result.trustScore = Math.min(score, maxScore);

  // Determine verdict
  if (result.trustScore >= EXIF_CONFIG.TRUST_SCORE_MINIMUM) {
    result.isValid = true;
    result.verdict = 'APPROVED';
  } else if (result.trustScore >= 40) {
    result.isValid = false;
    result.verdict = 'SUSPICIOUS';
    result.reason = 'LOW_TRUST_SCORE';
  } else {
    result.isValid = false;
    result.verdict = 'REJECTED';
    result.reason = 'FAILED_VERIFICATION';
  }

  return result;
}

/**
 * User-friendly validation with UI feedback
 */
export async function validateImageForReview(
  imageUri: string,
  userTier: 'guest' | 'free' | 'premium' = 'free'
): Promise<{ allowed: boolean; message: string; result: ExifValidationResult }> {
  // Extract EXIF
  const exifData = await extractExifData(imageUri);
  
  // Validate (now async)
  const result = await validateExifData(exifData, userTier);

  // Generate user message
  let message = '';
  
  switch (result.verdict) {
    case 'APPROVED':
      message = '✅ Снимката е валидна';
      return { allowed: true, message, result };
      
    case 'SUSPICIOUS':
      // Generic message - don't reveal specific reason
      message = 'Анти спам филтъра не хареса това изображение. Не се сърдете, той е тук за да ви предпази от лъжлива информация.';
      return { allowed: false, message, result };
      
    case 'REJECTED':
      // Generic message - don't reveal specific reason
      message = 'Анти спам филтъра не хареса това изображение. Не се сърдете, той е тук за да ви предпази от лъжлива информация.';
      return { allowed: false, message, result };
  }
}

/**
 * Show validation result to user
 */
export function showExifValidationAlert(result: ExifValidationResult) {
  let title = '';
  let message = '';
  
  switch (result.verdict) {
    case 'APPROVED':
      title = '✅ Снимката е одобрена';
      message = 'Trust Score: ' + result.trustScore + '%';
      break;
      
    case 'SUSPICIOUS':
      title = '⚠️ Съмнителна снимка';
      message = result.errors.concat(result.warnings).join('\n\n');
      break;
      
    case 'REJECTED':
      title = '❌ Снимката е отхвърлена';
      message = result.errors.concat(result.warnings).join('\n\n');
      break;
  }
  
  Alert.alert(title, message);
}

/**
 * Get user-friendly reason text
 */
export function getReasonText(reason?: string): string {
  switch (reason) {
    case 'MISSING_EXIF':
      return 'Снимката няма EXIF данни (възможно screenshot)';
    case 'TOO_RECENT':
      return 'Снимката е направена току-що (възможен screenshot)';
    case 'TOO_OLD':
      return 'Снимката е твърде стара';
    case 'LOW_TRUST_SCORE':
      return 'Ниска степен на доверие';
    case 'FAILED_VERIFICATION':
      return 'Неуспешна верификация';
    default:
      return 'Неизвестна причина';
  }
}

/**
 * Analytics & Logging
 */
export function logExifValidation(
  userId: string,
  result: ExifValidationResult,
  action: 'review' | 'comment' | 'post'
) {
  console.log('[EXIF Validation]', {
    userId,
    action,
    verdict: result.verdict,
    trustScore: result.trustScore,
    reason: result.reason,
    timestamp: new Date().toISOString(),
  });
  
  // In production: send to analytics/backend
  // trackEvent('exif_validation', { ... });
}

export default {
  extractExifData,
  validateExifData,
  validateImageForReview,
  showExifValidationAlert,
  getReasonText,
  logExifValidation,
};
