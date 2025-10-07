/**
 * Image Moderation API
 * 
 * Uses OpenAI's Moderation API to automatically check images for:
 * - Sexual content / Nudity
 * - Hate symbols
 * - Violence / Gore
 * - Self-harm
 * - Graphic content
 * 
 * The Moderation API is FREE and highly accurate.
 */

import { getOpenAIClient } from "./openai";
import * as FileSystem from 'expo-file-system';

export interface ImageModerationResult {
  flagged: boolean;
  categories: {
    sexual: boolean;
    hate: boolean;
    harassment: boolean;
    selfHarm: boolean;
    violence: boolean;
    sexualMinors: boolean;
    hatethreatening: boolean;
    violenceGraphic: boolean;
    selfHarmIntent: boolean;
    selfHarmInstructions: boolean;
    harassmentThreatening: boolean;
  };
  categoryScores: {
    sexual: number;
    hate: number;
    harassment: number;
    selfHarm: number;
    violence: number;
    sexualMinors: number;
    hatethreatening: number;
    violenceGraphic: number;
    selfHarmIntent: number;
    selfHarmInstructions: number;
    harassmentThreatening: number;
  };
  reason?: string; // User-friendly reason in Bulgarian
}

/**
 * Convert image URI to base64
 */
async function imageToBase64(imageUri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64;
  } catch (error) {
    console.error('[ImageModeration] Failed to convert image to base64:', error);
    throw new Error('Failed to read image file');
  }
}

/**
 * Get user-friendly reason in Bulgarian
 */
function getModerationReason(categories: ImageModerationResult['categories']): string {
  const reasons: string[] = [];

  if (categories.sexual || categories.sexualMinors) {
    reasons.push('сексуално съдържание');
  }
  if (categories.violence || categories.violenceGraphic) {
    reasons.push('насилие');
  }
  if (categories.hate || categories.hatethreatening) {
    reasons.push('омразна реч');
  }
  if (categories.harassment || categories.harassmentThreatening) {
    reasons.push('тормоз');
  }
  if (categories.selfHarm || categories.selfHarmIntent || categories.selfHarmInstructions) {
    reasons.push('саморазрушаване');
  }

  if (reasons.length === 0) {
    return 'неподходящо съдържание';
  }

  return reasons.join(', ');
}

/**
 * Moderate image content using OpenAI Moderation API
 * 
 * @param imageUri - Local URI to the image file
 * @returns Moderation result with flagged status and categories
 */
export async function moderateImage(imageUri: string): Promise<ImageModerationResult> {
  try {
    const openai = getOpenAIClient();

    // Convert image to base64
    const base64Image = await imageToBase64(imageUri);

    // Call OpenAI Moderation API with image
    // Note: Using vision model to analyze image content
    const response = await openai.moderations.create({
      model: "omni-moderation-latest", // Latest multimodal moderation model
      input: [
        {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${base64Image}`,
          },
        },
      ],
    });

    const result = response.results[0];

    // Map OpenAI categories to our format
    const moderationResult: ImageModerationResult = {
      flagged: result.flagged,
      categories: {
        sexual: result.categories.sexual || false,
        hate: result.categories.hate || false,
        harassment: result.categories.harassment || false,
        selfHarm: result.categories['self-harm'] || false,
        violence: result.categories.violence || false,
        sexualMinors: result.categories['sexual/minors'] || false,
        hatethreatening: result.categories['hate/threatening'] || false,
        violenceGraphic: result.categories['violence/graphic'] || false,
        selfHarmIntent: result.categories['self-harm/intent'] || false,
        selfHarmInstructions: result.categories['self-harm/instructions'] || false,
        harassmentThreatening: result.categories['harassment/threatening'] || false,
      },
      categoryScores: {
        sexual: result.category_scores.sexual || 0,
        hate: result.category_scores.hate || 0,
        harassment: result.category_scores.harassment || 0,
        selfHarm: result.category_scores['self-harm'] || 0,
        violence: result.category_scores.violence || 0,
        sexualMinors: result.category_scores['sexual/minors'] || 0,
        hatethreatening: result.category_scores['hate/threatening'] || 0,
        violenceGraphic: result.category_scores['violence/graphic'] || 0,
        selfHarmIntent: result.category_scores['self-harm/intent'] || 0,
        selfHarmInstructions: result.category_scores['self-harm/instructions'] || 0,
        harassmentThreatening: result.category_scores['harassment/threatening'] || 0,
      },
    };

    // Add user-friendly reason if flagged
    if (result.flagged) {
      moderationResult.reason = getModerationReason(moderationResult.categories);
    }

    return moderationResult;
  } catch (error: any) {
    console.error('[ImageModeration] Moderation failed:', error);

    // On error, return safe default (don't block, but log)
    // You can change this to block on error if preferred
    return {
      flagged: false, // Allow on error (fail-open)
      categories: {
        sexual: false,
        hate: false,
        harassment: false,
        selfHarm: false,
        violence: false,
        sexualMinors: false,
        hatethreatening: false,
        violenceGraphic: false,
        selfHarmIntent: false,
        selfHarmInstructions: false,
        harassmentThreatening: false,
      },
      categoryScores: {
        sexual: 0,
        hate: 0,
        harassment: 0,
        selfHarm: 0,
        violence: 0,
        sexualMinors: 0,
        hatethreatening: 0,
        violenceGraphic: 0,
        selfHarmIntent: 0,
        selfHarmInstructions: 0,
        harassmentThreatening: 0,
      },
      reason: 'Грешка при проверка - моля опитайте отново',
    };
  }
}

/**
 * Quick check if image is safe (not flagged)
 */
export async function isImageSafe(imageUri: string): Promise<boolean> {
  const result = await moderateImage(imageUri);
  return !result.flagged;
}

/**
 * Get the most concerning category (highest score)
 */
export function getMostConcerningCategory(result: ImageModerationResult): {
  category: string;
  score: number;
} | null {
  if (!result.flagged) return null;

  let maxCategory = '';
  let maxScore = 0;

  Object.entries(result.categoryScores).forEach(([category, score]) => {
    if (score > maxScore) {
      maxScore = score;
      maxCategory = category;
    }
  });

  return maxCategory ? { category: maxCategory, score: maxScore } : null;
}

/**
 * Log moderation result for analytics
 */
export function logImageModeration(
  userId: string,
  result: ImageModerationResult
) {
  console.log('[ImageModeration] Result:', {
    userId,
    flagged: result.flagged,
    reason: result.reason,
    categories: Object.entries(result.categories)
      .filter(([_, value]) => value)
      .map(([key]) => key),
    timestamp: new Date().toISOString(),
  });

  // TODO: Send to analytics backend
  // trackEvent('image_moderation', { ... });
}

export default {
  moderateImage,
  isImageSafe,
  getMostConcerningCategory,
  logImageModeration,
};
