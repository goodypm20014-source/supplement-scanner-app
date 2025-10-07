import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SupplementAnalysis } from "../api/supplement-backend";

// User tier levels
export type UserTier = "guest" | "free" | "premium";

// Supplement categories
export type SupplementCategory = 
  | "vitamins"      // Витамини (витамини и минерали)
  | "herbs"         // Билки (билки и ботанически)
  | "proteins"      // Протеини (аминокиселини и протеини)
  | "probiotics"    // Пробиотици (ензими, метаболити и други)
  | "multi";        // Мулти (комбинирани или функционални)

// Moderation status for all public content
export type ModerationStatus = "pending" | "approved" | "rejected" | "flagged";

export interface ModerationResult {
  status: ModerationStatus;
  timestamp: number;
  reason?: string; // If rejected or flagged
  confidence: number; // 0-1 AI confidence score
}

export interface ScanRecord {
  id: string;
  timestamp: number;
  imageUri: string;
  analysis: SupplementAnalysis;
  score?: number; // Scoring system for supplements (0-100)
  category?: SupplementCategory; // Primary category of the supplement
}

export interface FavoriteIngredient {
  id: string;
  name: string;
  addedAt: number;
  analysis?: {
    overall_score: number;
    summary: string;
  };
}

export interface StackComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
  moderation?: ModerationResult; // AI moderation for comments
}

export interface FeedComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  imageUri?: string;
  timestamp: number;
  // Reply support
  replyTo?: {
    commentId: string;
    userName: string;
    content: string;
  };
}

export interface FeedPost {
  id: string;
  userName: string;
  userId: string;
  timestamp: number;
  content: string;  // review text or main content
  imageUri?: string;
  likes: string[]; // array of userIds who liked
  comments: FeedComment[];
  type: "stack" | "supplement" | "text";
  // For supplement posts
  supplementName?: string;
  brand?: string;
  rating?: number;
  category?: SupplementCategory;
  // Attached data
  attachedData?: any;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export interface Stack {
  id: string;
  name: string;
  description?: string;
  supplements: string[]; // supplement IDs or names
  reminders: StackReminder[];
  category?: SupplementCategory; // Primary category of this stack
  aiAnalysis?: {
    compatibility: number; // 0-100
    warnings: string[];
    recommendations: string[];
  };
  // Social features
  isPublic: boolean;
  createdBy: string; // userId
  createdByName: string;
  likes: string[]; // array of userIds who liked
  comments: StackComment[];
  followers: string[]; // array of userIds following this stack
  createdAt: number;
  moderation?: ModerationResult; // AI moderation for public stacks
}

export interface StackReminder {
  supplementName: string;
  time: string; // HH:MM format
  days: number[]; // 0-6 (Sunday-Saturday)
  enabled: boolean;
}

export interface Message {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  content: string;
  timestamp: number;
  read: boolean;
  type: "message" | "supplement_share" | "stack_share";
  attachedData?: any; // supplement or stack data
}

export interface Notification {
  id: string;
  type: "friend_request" | "friend_accept" | "like" | "comment" | "share" | "new_product";
  fromUserId?: string;
  fromUserName?: string;
  message: string;
  timestamp: number;
  read: boolean;
  actionData?: any;
}

export interface Friend {
  id: string;
  userId: string;
  name: string;
  status: "pending" | "accepted" | "blocked";
  since: number;
}

export interface PublicProfileCard {
  userId: string;
  name: string;
  bio?: string;
  interests: string[]; // ["Фитнес", "Здраве", "Вегетарианство"]
  isPublic: boolean;
  shareableInfo: {
    favoriteSupplements: boolean;
    stacks: boolean;
    goals: boolean;
  };
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // ionicon name
  earnedAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phoneNumber?: string; // For SMS verification
  tier: UserTier;
  registeredAt?: number;
  subscriptionExpiresAt?: number;
  hasCompletedOnboarding: boolean;
  profileCard: PublicProfileCard;
  // Profile customization
  profilePhotoUri?: string; // Local URI or URL to profile photo
  bio?: string; // User bio/about me
  // Verification status
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  // Social features
  rating: number; // 0-5 user reputation score
  badges: Badge[];
  following: string[]; // userIds being followed
  followers: string[]; // userIds following this user
  savedPosts: string[]; // postIds that user saved
}

export type ThemeMode = "auto" | "light" | "dark";
export type FontSize = "small" | "medium" | "large" | "xlarge";

export interface AppSettings {
  hapticsEnabled: boolean;
  themeMode: ThemeMode;
  fontSize: FontSize;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
}

interface AppState {
  user: UserProfile;
  settings: AppSettings;
  scans: ScanRecord[];
  favorites: FavoriteIngredient[];
  stacks: Stack[];
  activeStackId: string | null; // ID of the active stack for reminders
  feedPosts: FeedPost[];
  productReviews: ProductReview[];
  messages: Message[];
  notifications: Notification[];
  friends: Friend[];
  
  // User actions
  completeOnboarding: () => void;
  setUserTier: (tier: UserTier) => void;
  registerUser: (email: string, name: string) => void;
  subscribeToPremium: () => void;
  updateProfileCard: (card: Partial<PublicProfileCard>) => void;
  
  // Scan actions
  addScan: (scan: ScanRecord) => void;
  canAccessDetailedAnalysis: () => boolean;
  
  // Favorites (free+ users)
  addFavorite: (ingredient: FavoriteIngredient) => void;
  removeFavorite: (id: string) => void;
  canAccessFavorites: () => boolean;
  
  // Stacks (premium only)
  addStack: (stack: Stack) => void;
  updateStack: (id: string, stack: Partial<Stack>) => void;
  removeStack: (id: string) => void;
  addSupplementToStack: (stackId: string, supplementName: string) => void;
  setActiveStack: (stackId: string | null) => void;
  canAccessStacks: () => boolean;
  toggleStackPublic: (stackId: string) => void;
  likeStack: (stackId: string) => void;
  unlikeStack: (stackId: string) => void;
  addStackComment: (stackId: string, content: string) => void;
  followStack: (stackId: string) => void;
  unfollowStack: (stackId: string) => void;
  
  // Social features
  canPostToFeed: () => boolean;
  canShareViaSMS: () => boolean;
  canSendMessages: () => boolean;
  followUser: (userId: string) => void;
  unfollowUser: (userId: string) => void;
  isFollowingUser: (userId: string) => boolean;
  
  // Feed posts
  addFeedPost: (post: FeedPost) => void;
  updateFeedPost: (postId: string, updates: Partial<FeedPost>) => void;
  deleteFeedPost: (postId: string) => void;
  clearAllFeedPosts: () => void;
  likeFeedPost: (postId: string) => void;
  unlikeFeedPost: (postId: string) => void;
  addFeedComment: (postId: string, comment: FeedComment) => void;
  saveFeedPost: (postId: string) => void;
  unsaveFeedPost: (postId: string) => void;
  isPostSaved: (postId: string) => boolean;
  
  // Product reviews
  addProductReview: (review: ProductReview) => void;
  getProductReviews: (productId: string) => ProductReview[];
  
  // Messages & Notifications
  addMessage: (message: Message) => void;
  markMessageAsRead: (id: string) => void;
  addNotification: (notification: Notification) => void;
  markNotificationAsRead: (id: string) => void;
  getUnreadMessagesCount: () => number;
  getUnreadNotificationsCount: () => number;
  
  // Friends
  sendFriendRequest: (userId: string, userName: string) => void;
  acceptFriendRequest: (friendId: string) => void;
  removeFriend: (friendId: string) => void;
  getFriends: () => Friend[];
  
  // Database access (premium only)
  canAccessFullDatabase: () => boolean;
  
  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void;
  toggleHaptics: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setFontSize: (size: FontSize) => void;
  
  // Dev helpers
  addMockData: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: {
        id: Date.now().toString(),
        name: "Гост",
        tier: "guest",
        hasCompletedOnboarding: false,
        rating: 0,
        badges: [],
        following: [],
        followers: [],
        savedPosts: [],
        isPhoneVerified: false,
        isEmailVerified: false,
        profileCard: {
          userId: Date.now().toString(),
          name: "Гост",
          interests: [],
          isPublic: false,
          shareableInfo: {
            favoriteSupplements: false,
            stacks: false,
            goals: false,
          },
        },
      },
      settings: {
        hapticsEnabled: true,
        themeMode: "auto",
        fontSize: "medium",
        notificationsEnabled: true,
        soundEnabled: true,
      },
      scans: [],
      favorites: [],
      stacks: [],
      activeStackId: null,
      feedPosts: [],
      productReviews: [],
      messages: [],
      notifications: [],
      friends: [],

      // User tier management
      completeOnboarding: () => {
        set((state) => ({
          user: { ...state.user, hasCompletedOnboarding: true },
        }));
      },

      setUserTier: (tier) => {
        set((state) => ({
          user: { ...state.user, tier },
        }));
      },

      registerUser: (email, name) => {
        set((state) => ({
          user: {
            ...state.user,
            email,
            name,
            tier: "free",
            registeredAt: Date.now(),
          },
        }));
      },

      subscribeToPremium: () => {
        const now = Date.now();
        const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // 30 days
        
        set((state) => ({
          user: {
            ...state.user,
            tier: "premium",
            subscriptionExpiresAt: expiresAt,
          },
        }));
      },

      // Scan management
      addScan: (scan) => {
        set((state) => ({
          scans: [scan, ...state.scans],
        }));
      },

      canAccessDetailedAnalysis: () => {
        const tier = get().user.tier;
        return tier === "free" || tier === "premium";
      },

      // Favorites (free+ only)
      addFavorite: (ingredient) => {
        const state = get();
        if (!state.canAccessFavorites()) return;
        
        set((state) => ({
          favorites: [...state.favorites, ingredient],
        }));
      },

      removeFavorite: (id) => {
        set((state) => ({
          favorites: state.favorites.filter((fav) => fav.id !== id),
        }));
      },

      canAccessFavorites: () => {
        const tier = get().user.tier;
        return tier === "free" || tier === "premium";
      },

      // Stacks (premium only)
      addStack: (stack) => {
        const state = get();
        if (!state.canAccessStacks()) return;
        
        set((state) => ({
          stacks: [...state.stacks, stack],
        }));
      },

      updateStack: (id, updates) => {
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === id ? { ...stack, ...updates } : stack
          ),
        }));
      },

      removeStack: (id) => {
        set((state) => ({
          stacks: state.stacks.filter((stack) => stack.id !== id),
        }));
      },

      addSupplementToStack: (stackId, supplementName) => {
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId && !stack.supplements.includes(supplementName)
              ? { ...stack, supplements: [...stack.supplements, supplementName] }
              : stack
          ),
        }));
      },

      setActiveStack: (stackId) => {
        set({ activeStackId: stackId });
      },

      canAccessStacks: () => {
        return get().user.tier === "premium";
      },

      // Social features
      canPostToFeed: () => {
        return get().user.tier === "premium";
      },

      canShareViaSMS: () => {
        return get().user.tier === "premium";
      },

      // Database access
      canAccessFullDatabase: () => {
        return get().user.tier === "premium";
      },

      // Profile card
      updateProfileCard: (card) => {
        set((state) => ({
          user: {
            ...state.user,
            profileCard: { ...state.user.profileCard, ...card },
          },
        }));
      },

      // Messages & Notifications
      canSendMessages: () => {
        return get().user.tier !== "guest";
      },

      addMessage: (message) => {
        set((state) => ({
          messages: [message, ...state.messages],
        }));
      },

      markMessageAsRead: (id) => {
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === id ? { ...msg, read: true } : msg
          ),
        }));
      },

      addNotification: (notification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
        }));
      },

      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((notif) =>
            notif.id === id ? { ...notif, read: true } : notif
          ),
        }));
      },

      getUnreadMessagesCount: () => {
        return get().messages.filter((msg) => !msg.read).length;
      },

      getUnreadNotificationsCount: () => {
        return get().notifications.filter((notif) => !notif.read).length;
      },

      // Friends
      sendFriendRequest: (userId, userName) => {
        const newFriend: Friend = {
          id: Date.now().toString(),
          userId,
          name: userName,
          status: "pending",
          since: Date.now(),
        };
        set((state) => ({
          friends: [...state.friends, newFriend],
        }));
      },

      acceptFriendRequest: (friendId) => {
        set((state) => ({
          friends: state.friends.map((friend) =>
            friend.id === friendId ? { ...friend, status: "accepted" } : friend
          ),
        }));
      },

      removeFriend: (friendId) => {
        set((state) => ({
          friends: state.friends.filter((friend) => friend.id !== friendId),
        }));
      },

      getFriends: () => {
        return get().friends.filter((f) => f.status === "accepted");
      },

      // Stack social features
      toggleStackPublic: (stackId) => {
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId ? { ...stack, isPublic: !stack.isPublic } : stack
          ),
        }));
      },

      likeStack: (stackId) => {
        const userId = get().user.id;
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId && !stack.likes.includes(userId)
              ? { ...stack, likes: [...stack.likes, userId] }
              : stack
          ),
        }));
      },

      unlikeStack: (stackId) => {
        const userId = get().user.id;
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId
              ? { ...stack, likes: stack.likes.filter((id) => id !== userId) }
              : stack
          ),
        }));
      },

      addStackComment: (stackId, content) => {
        const user = get().user;
        const comment: StackComment = {
          id: Date.now().toString(),
          userId: user.id,
          userName: user.name,
          content,
          timestamp: Date.now(),
        };

        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId
              ? { ...stack, comments: [...stack.comments, comment] }
              : stack
          ),
        }));
      },

      followStack: (stackId) => {
        const userId = get().user.id;
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId && !stack.followers.includes(userId)
              ? { ...stack, followers: [...stack.followers, userId] }
              : stack
          ),
        }));
      },

      unfollowStack: (stackId) => {
        const userId = get().user.id;
        set((state) => ({
          stacks: state.stacks.map((stack) =>
            stack.id === stackId
              ? { ...stack, followers: stack.followers.filter((id) => id !== userId) }
              : stack
          ),
        }));
      },

      // User following
      followUser: (userId) => {
        set((state) => ({
          user: {
            ...state.user,
            following: (state.user.following || []).includes(userId)
              ? state.user.following
              : [...(state.user.following || []), userId],
          },
        }));
      },

      unfollowUser: (userId) => {
        set((state) => ({
          user: {
            ...state.user,
            following: (state.user.following || []).filter((id) => id !== userId),
          },
        }));
      },

      isFollowingUser: (userId) => {
        return get().user.following?.includes(userId) || false;
      },

      // Feed posts management
      addFeedPost: (post) => {
        set((state) => ({
          feedPosts: [post, ...state.feedPosts],
        }));
      },

      updateFeedPost: (postId, updates) => {
        set((state) => ({
          feedPosts: state.feedPosts.map((post) =>
            post.id === postId ? { ...post, ...updates } : post
          ),
        }));
      },

      deleteFeedPost: (postId) => {
        set((state) => ({
          feedPosts: state.feedPosts.filter((post) => post.id !== postId),
        }));
      },

      clearAllFeedPosts: () => {
        set({ feedPosts: [] });
      },

      likeFeedPost: (postId) => {
        const userId = get().user.id;
        const post = get().feedPosts.find(p => p.id === postId);
        
        set((state) => ({
          feedPosts: state.feedPosts.map((post) =>
            post.id === postId && !post.likes.includes(userId)
              ? { ...post, likes: [...post.likes, userId] }
              : post
          ),
        }));

        // Add notification to post owner
        if (post && post.userId !== userId && !post.likes.includes(userId)) {
          get().addNotification({
            id: Date.now().toString(),
            type: "like",
            fromUserId: userId,
            fromUserName: get().user.name,
            message: `${get().user.name} хареса вашата публикация`,
            timestamp: Date.now(),
            read: false,
            actionData: { postId },
          });
        }
      },

      unlikeFeedPost: (postId) => {
        const userId = get().user.id;
        set((state) => ({
          feedPosts: state.feedPosts.map((post) =>
            post.id === postId
              ? { ...post, likes: post.likes.filter((id) => id !== userId) }
              : post
          ),
        }));
      },

      addFeedComment: (postId, comment) => {
        set((state) => ({
          feedPosts: state.feedPosts.map((post) =>
            post.id === postId
              ? { ...post, comments: [...post.comments, comment] }
              : post
          ),
        }));

        // Add notification to post owner
        const post = get().feedPosts.find(p => p.id === postId);
        if (post && post.userId !== comment.userId) {
          get().addNotification({
            id: Date.now().toString(),
            type: "comment",
            fromUserId: comment.userId,
            fromUserName: comment.userName,
            message: `${comment.userName} коментира вашата публикация`,
            timestamp: Date.now(),
            read: false,
            actionData: { postId },
          });
        }
      },

      saveFeedPost: (postId) => {
        set((state) => ({
          user: {
            ...state.user,
            savedPosts: [...state.user.savedPosts, postId],
          },
        }));
      },

      unsaveFeedPost: (postId) => {
        set((state) => ({
          user: {
            ...state.user,
            savedPosts: state.user.savedPosts.filter((id) => id !== postId),
          },
        }));
      },

      isPostSaved: (postId) => {
        return get().user.savedPosts?.includes(postId) || false;
      },

      // Product reviews management
      addProductReview: (review) => {
        set((state) => ({
          productReviews: [review, ...state.productReviews],
        }));
      },

      getProductReviews: (productId) => {
        return get().productReviews.filter(r => r.productId === productId);
      },

      // Settings management
      updateSettings: (settings) => {
        set((state) => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      toggleHaptics: () => {
        set((state) => ({
          settings: { ...state.settings, hapticsEnabled: !state.settings.hapticsEnabled },
        }));
      },

      setThemeMode: (mode) => {
        set((state) => ({
          settings: { ...state.settings, themeMode: mode },
        }));
      },

      setFontSize: (size) => {
        set((state) => ({
          settings: { ...state.settings, fontSize: size },
        }));
      },

      // Dev helper to add mock data for testing
      addMockData: () => {
        const userId = get().user.id;
        const userName = get().user.name;

        // Add mock friends
        const mockFriends: Friend[] = [
          {
            id: "friend-1",
            userId: "user2",
            name: "Мария Петрова",
            status: "accepted",
            since: Date.now() - 60 * 24 * 60 * 60 * 1000,
          },
          {
            id: "friend-2",
            userId: "user3",
            name: "Георги Иванов",
            status: "accepted",
            since: Date.now() - 30 * 24 * 60 * 60 * 1000,
          },
          {
            id: "friend-3",
            userId: "user4",
            name: "Елена Димитрова",
            status: "pending",
            since: Date.now() - 2 * 24 * 60 * 60 * 1000,
          },
        ];

        // Add mock messages
        const mockMessages: Message[] = [
          {
            id: "msg-1",
            fromUserId: "user2",
            fromUserName: "Мария Петрова",
            toUserId: userId,
            content: "Здравей! Видях твоя stack със сутрешни добавки. Много добра комбинация!",
            timestamp: Date.now() - 2 * 60 * 60 * 1000,
            read: false,
            type: "message",
          },
          {
            id: "msg-2",
            fromUserId: "user3",
            fromUserName: "Георги Иванов",
            toUserId: userId,
            content: "Пробвал ли си BCAA 2:1:1 от Optimum Nutrition? Препоръчвам го!",
            timestamp: Date.now() - 24 * 60 * 60 * 1000,
            read: true,
            type: "message",
          },
          {
            id: "msg-3",
            fromUserId: "user2",
            fromUserName: "Мария Петрова",
            toUserId: userId,
            content: "Между другото, имаш ли препоръка за магнезий?",
            timestamp: Date.now() - 1 * 60 * 60 * 1000,
            read: false,
            type: "message",
          },
        ];

        // Add mock badges
        const mockBadges: Badge[] = [
          {
            id: "1",
            name: "Early Adopter",
            description: "Един от първите потребители",
            icon: "rocket",
            earnedAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
          },
          {
            id: "2",
            name: "Stack Master",
            description: "Създал 5+ стака",
            icon: "trophy",
            earnedAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
          },
          {
            id: "3",
            name: "Helpful",
            description: "Получени 10+ харесвания",
            icon: "thumbs-up",
            earnedAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
          },
        ];

        // Create mock stacks
        const mockStacks: Stack[] = [
          {
            id: "mock-1",
            name: "Сутрешна рутина",
            description: "Моите основни добавки за започване на деня с енергия и фокус",
            supplements: ["Vitamin D3", "Omega-3", "Magnesium", "B-Complex"],
            category: "vitamins",
            reminders: [
              {
                supplementName: "Vitamin D3",
                time: "08:00",
                days: [1, 2, 3, 4, 5],
                enabled: true,
              },
            ],
            aiAnalysis: {
              compatibility: 92,
              warnings: [],
              recommendations: [
                "Отлична комбинация за имунна система",
                "D3 се усвоява по-добре с мазнини (Omega-3)",
              ],
            },
            isPublic: true,
            createdBy: userId,
            createdByName: userName,
            likes: ["user2", "user3", "user5"],
            comments: [
              {
                id: "c1",
                userId: "user2",
                userName: "Мария Петрова",
                content: "Супер комбинация! Ползвам същото от месец и се чувствам много по-добре.",
                timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
              },
            ],
            followers: ["user2", "user4"],
            createdAt: Date.now() - 45 * 24 * 60 * 60 * 1000,
          },
          {
            id: "mock-2",
            name: "Pre-workout",
            description: "За максимална енергия и издръжливост в залата",
            supplements: ["Creatine", "Beta-Alanine", "Citrulline", "Caffeine"],
            category: "proteins",
            reminders: [],
            aiAnalysis: {
              compatibility: 88,
              warnings: ["Кофеинът може да причини безсъние ако се взема след 16:00ч"],
              recommendations: [
                "Вземете 30-45 мин преди тренировка",
                "Добавете L-Theanine за баланс на кофеина",
              ],
            },
            isPublic: true,
            createdBy: userId,
            createdByName: userName,
            likes: ["user1", "user3", "user4", "user6"],
            comments: [
              {
                id: "c2",
                userId: "user3",
                userName: "Георги Иванов",
                content: "Пробвал съм подобна комбинация. Beta-alanine наистина помага!",
                timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000,
              },
              {
                id: "c3",
                userId: "user1",
                userName: "Иван Димитров",
                content: "Колко грама креатин взимаш на ден?",
                timestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
              },
            ],
            followers: ["user1", "user3", "user5"],
            createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
          },
          {
            id: "mock-3",
            name: "Вечерна регенерация",
            description: "За качествен сън и възстановяване на мускулите",
            supplements: ["ZMA", "Ashwagandha", "L-Theanine"],
            category: "herbs",
            reminders: [
              {
                supplementName: "ZMA",
                time: "22:00",
                days: [0, 1, 2, 3, 4, 5, 6],
                enabled: true,
              },
            ],
            aiAnalysis: {
              compatibility: 95,
              warnings: [],
              recommendations: [
                "Перфектна комбинация за сън",
                "ZMA подобрява качеството на дълбокия сън",
              ],
            },
            isPublic: false,
            createdBy: userId,
            createdByName: userName,
            likes: [],
            comments: [],
            followers: [],
            createdAt: Date.now() - 20 * 24 * 60 * 60 * 1000,
          },
        ];

        // Add mock favorites
        const mockFavorites: FavoriteIngredient[] = [
          { id: "fav-1", name: "Creatine Monohydrate", addedAt: Date.now() - 60 * 24 * 60 * 60 * 1000 },
          { id: "fav-2", name: "Omega-3 Fish Oil", addedAt: Date.now() - 50 * 24 * 60 * 60 * 1000 },
          { id: "fav-3", name: "Vitamin D3", addedAt: Date.now() - 40 * 24 * 60 * 60 * 1000 },
        ];

        // Add mock feed posts (5 posts with comments for testing)
        const mockFeedPosts: FeedPost[] = [
          {
            id: "feed-1",
            userName: "Иван Петров",
            userId: "user1",
            timestamp: Date.now() - 2 * 60 * 60 * 1000,
            content: "Отличен продукт! Забелязвам по-бърз възстановяване след тренировка. Използвам го вече месец и резултатите са впечатляващи.",
            type: "supplement",
            supplementName: "BCAA 2:1:1",
            brand: "Optimum Nutrition",
            rating: 5,
            category: "proteins",
            likes: ["user5", "user6", "user3"],
            comments: [
              {
                id: "c1-1",
                userId: "user2",
                userName: "Мария Георгиева",
                content: "Колко грама взимаш на ден? Мисля да си го взема и аз.",
                timestamp: Date.now() - 1.5 * 60 * 60 * 1000,
              },
              {
                id: "c1-2",
                userId: "user1",
                userName: "Иван Петров",
                content: "Взимам 5г преди тренировка. Препоръчвам!",
                timestamp: Date.now() - 1 * 60 * 60 * 1000,
              },
              {
                id: "c1-3",
                userId: "user3",
                userName: "Георги Иванов",
                content: "Супер е този бранд! И аз го използвам от години.",
                timestamp: Date.now() - 0.5 * 60 * 60 * 1000,
              },
            ],
          },
          {
            id: "feed-2",
            userName: "Мария Георгиева",
            userId: "user2",
            timestamp: Date.now() - 5 * 60 * 60 * 1000,
            content: "Препоръчвам! Високо качество и без неприятен вкус. Имам много повече енергия през деня.",
            type: "supplement",
            supplementName: "Omega-3 Fish Oil",
            brand: "Nordic Naturals",
            rating: 5,
            category: "probiotics",
            likes: ["user3", "user4", "user5", "user1"],
            comments: [
              {
                id: "c2-1",
                userId: "user4",
                userName: "Елена Димитрова",
                content: "Има ли рибен вкус? Това ми е проблем с повечето омега-3.",
                timestamp: Date.now() - 4 * 60 * 60 * 1000,
              },
              {
                id: "c2-2",
                userId: "user2",
                userName: "Мария Георгиева",
                content: "Изобщо няма! Това е най-добрият който съм пробвала.",
                timestamp: Date.now() - 3.5 * 60 * 60 * 1000,
              },
            ],
          },
          {
            id: "feed-3",
            userName: "Георги Иванов",
            userId: "user3",
            timestamp: Date.now() - 12 * 60 * 60 * 1000,
            content: "Започвам нов тренировъчен цикъл следващата седмица! Има ли някой препоръки за добри pre-workout добавки? Търся нещо без много кофеин.",
            type: "text",
            likes: ["user2", "user5", "user6"],
            comments: [
              {
                id: "c3-1",
                userId: "user1",
                userName: "Иван Петров",
                content: "Препоръчвам креатин + бета-аланин. Работят страхотно за мен.",
                timestamp: Date.now() - 11 * 60 * 60 * 1000,
              },
              {
                id: "c3-2",
                userId: "user5",
                userName: "Петър Стоянов",
                content: "Пробвай Citrulline Malate за по-добра помпа. Много ефективно!",
                timestamp: Date.now() - 10 * 60 * 60 * 1000,
              },
              {
                id: "c3-3",
                userId: "user2",
                userName: "Мария Георгиева",
                content: "Бета-аланин е супер! Обичам изтръпването преди тренировка 😄",
                timestamp: Date.now() - 9 * 60 * 60 * 1000,
              },
              {
                id: "c3-4",
                userId: "user3",
                userName: "Георги Иванов",
                content: "Благодаря на всички! Ще пробвам тази комбинация.",
                timestamp: Date.now() - 8 * 60 * 60 * 1000,
              },
            ],
          },
          {
            id: "feed-4",
            userName: "Елена Димитрова",
            userId: "user4",
            timestamp: Date.now() - 24 * 60 * 60 * 1000,
            content: "Най-добрият магнезий! Спя много по-добре и нямам повече крампи след тренировка.",
            type: "supplement",
            supplementName: "Magnesium Glycinate",
            brand: "Doctor's Best",
            rating: 5,
            category: "vitamins",
            likes: ["user3", "user4", "user6", "user2", "user1"],
            comments: [
              {
                id: "c4-1",
                userId: "user6",
                userName: "Христина Николова",
                content: "Кога го взимаш - сутрин или вечер?",
                timestamp: Date.now() - 23 * 60 * 60 * 1000,
              },
              {
                id: "c4-2",
                userId: "user4",
                userName: "Елена Димитрова",
                content: "Взимам го вечер, около час преди лягане. Подобрява съня страхотно!",
                timestamp: Date.now() - 22 * 60 * 60 * 1000,
              },
              {
                id: "c4-3",
                userId: "user1",
                userName: "Иван Петров",
                content: "Чувал съм много добри неща за този бранд. Сега ще го пробвам!",
                timestamp: Date.now() - 21 * 60 * 60 * 1000,
              },
            ],
          },
          {
            id: "feed-5",
            userName: "Петър Стоянов",
            userId: "user5",
            timestamp: Date.now() - 36 * 60 * 60 * 1000,
            content: "Страхотна общност сте! Научих толкова много полезни неща тук за добавки и тренировки. Благодаря ви! 💪",
            type: "text",
            likes: ["user2", "user3", "user6", "user1", "user4"],
            comments: [
              {
                id: "c5-1",
                userId: "user2",
                userName: "Мария Георгиева",
                content: "И ние се учим един от друг! Това е най-хубавото. 😊",
                timestamp: Date.now() - 35 * 60 * 60 * 1000,
              },
              {
                id: "c5-2",
                userId: "user3",
                userName: "Георги Иванов",
                content: "Точно така! Заедно сме по-силни. 💪",
                timestamp: Date.now() - 34 * 60 * 60 * 1000,
              },
            ],
          },
        ];

        set((state) => ({
          user: {
            ...state.user,
            rating: 4.5,
            badges: mockBadges,
          },
          stacks: [
            ...state.stacks.filter(stack => !mockStacks.find(ms => ms.id === stack.id)),
            ...mockStacks
          ], // Avoid duplicates
          activeStackId: mockStacks[0].id, // Set first mock stack as active
          favorites: [
            ...state.favorites.filter(fav => !mockFavorites.find(mf => mf.id === fav.id)),
            ...mockFavorites
          ], // Avoid duplicates
          friends: [
            ...state.friends.filter(friend => !mockFriends.find(mf => mf.id === friend.id)),
            ...mockFriends
          ], // Avoid duplicates
          messages: [
            ...state.messages.filter(msg => !mockMessages.find(mm => mm.id === msg.id)),
            ...mockMessages
          ], // Avoid duplicates
          feedPosts: mockFeedPosts, // Replace feed posts instead of appending
        }));
      },
    }),
    {
      name: "supplement-app-storage",
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persistedState: any, version: number) => {
        // Migrate old data to ensure savedPosts exists
        if (persistedState && persistedState.user && !persistedState.user.savedPosts) {
          persistedState.user.savedPosts = [];
        }
        return persistedState;
      },
    }
  )
);
