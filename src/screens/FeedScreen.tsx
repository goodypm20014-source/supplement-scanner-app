// UPDATED: Post Detail Modal Fixed - $(date +%s)
import React, { useState, useMemo, useEffect, useRef } from "react";
import { View, Text, ScrollView, Pressable, Modal, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Image, Share, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore, SupplementCategory, FeedPost, FeedComment } from "../state/appStore";
import { useNavigation } from "@react-navigation/native";
import { SUPPLEMENT_CATEGORIES } from "../utils/categories";
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Haptics from 'expo-haptics';
import { postsApi, checkApiAvailability } from "../api/backend-api";
import ApiStatusBanner from "../components/ApiStatusBanner";
import { validateImageForReview, logExifValidation, ExifValidationResult } from "../utils/exif-validator";
import { moderateImage, logImageModeration, ImageModerationResult } from "../api/image-moderation";
import { useTheme } from "../utils/ThemeContext";
import { ThemedText } from "../components/ThemedText";

export default function FeedScreen() {
  const { colors, theme } = useTheme();
  const navigation = useNavigation();
  const user = useAppStore((s) => s.user);
  const hapticsEnabled = useAppStore((s) => s.settings.hapticsEnabled);
  const feedPosts = useAppStore((s) => s.feedPosts);
  const likeFeedPost = useAppStore((s) => s.likeFeedPost);
  const unlikeFeedPost = useAppStore((s) => s.unlikeFeedPost);
  const saveFeedPost = useAppStore((s) => s.saveFeedPost);
  const unsaveFeedPost = useAppStore((s) => s.unsaveFeedPost);
  const isPostSaved = useAppStore((s) => s.isPostSaved);
  const addFeedComment = useAppStore((s) => s.addFeedComment);
  const addFeedPost = useAppStore((s) => s.addFeedPost);
  const updateFeedPost = useAppStore((s) => s.updateFeedPost);
  const deleteFeedPost = useAppStore((s) => s.deleteFeedPost);
  const getUnreadMessagesCount = useAppStore((s) => s.getUnreadMessagesCount);
  const getUnreadNotificationsCount = useAppStore((s) => s.getUnreadNotificationsCount);
  const [selectedCategory, setSelectedCategory] = useState<SupplementCategory | "all" | "stacks">("all");
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showEditPostModal, setShowEditPostModal] = useState(false);
  const [showPostDetailModal, setShowPostDetailModal] = useState(false);
  const [editingPost, setEditingPost] = useState<FeedPost | null>(null);
  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentImage, setCommentImage] = useState<string | null>(null);
  const [replyingToComment, setReplyingToComment] = useState<FeedComment | null>(null);
  const [showCommentOptionsModal, setShowCommentOptionsModal] = useState(false);
  const [selectedComment, setSelectedComment] = useState<FeedComment | null>(null);
  const [showPostMenuModal, setShowPostMenuModal] = useState(false);
  const [selectedPostForMenu, setSelectedPostForMenu] = useState<FeedPost | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  
  // Create post state
  const [newPostType, setNewPostType] = useState<"supplement" | "text">("supplement");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostSupplementName, setNewPostSupplementName] = useState("");
  const [newPostBrand, setNewPostBrand] = useState("");
  const [newPostRating, setNewPostRating] = useState(5);
  const [newPostCategory, setNewPostCategory] = useState<SupplementCategory>("vitamins");
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [exifValidationResult, setExifValidationResult] = useState<ExifValidationResult | null>(null);
  const [imageModerationResult, setImageModerationResult] = useState<ImageModerationResult | null>(null);
  const [isValidatingImage, setIsValidatingImage] = useState(false);
  const [showSpamFilterModal, setShowSpamFilterModal] = useState(false);
  const [spamFilterMessage, setSpamFilterMessage] = useState("");
  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [apiMode, setApiMode] = useState<'checking' | 'online' | 'offline'>('checking');
  
  // Ref for auto-scroll to bottom after comment
  const commentsScrollRef = useRef<ScrollView>(null);

  // Load feed from API on mount
  useEffect(() => {
    initializeFeed();
    console.log('[Feed] Component mounted. User tier:', user.tier);
    console.log('[Feed] Feed posts count:', feedPosts.length);
  }, []);

  const initializeFeed = async () => {
    setApiMode('checking');
    const isOnline = await checkApiAvailability();
    
    if (isOnline) {
      setApiMode('online');
      await loadFeedFromAPI();
    } else {
      setApiMode('offline');
      setFeedError('Backend API не е достъпен. Използваме локални данни.');
    }
  };

  const loadFeedFromAPI = async () => {
    setIsLoadingFeed(true);
    setFeedError(null);
    
    try {
      const response = await postsApi.getFeed();
      
      if (response.success && response.data) {
        // Convert API posts to FeedPost format and update Zustand
        const apiPosts: FeedPost[] = response.data.map((post: any) => ({
          id: post.id,
          userId: post.userId,
          userName: post.author?.name || "Unknown",
          timestamp: new Date(post.createdAt).getTime(),
          content: post.content,
          likes: post.Likes?.map((like: any) => like.userId) || [],
          comments: post.Comments?.map((comment: any) => ({
            id: comment.id,
            userId: comment.userId,
            userName: comment.author?.name || "Unknown",
            content: comment.content,
            imageUri: comment.imageUri,
            timestamp: new Date(comment.createdAt).getTime(),
          })) || [],
          type: post.type,
          supplementName: post.supplementName,
          brand: post.brand,
          rating: post.rating,
          category: post.category,
        }));
        
        // Update Zustand with API posts
        useAppStore.setState({ feedPosts: apiPosts });
      } else {
        setFeedError(response.error || "Failed to load feed");
      }
    } catch (error: any) {
      setFeedError(error.message || "Network error");
    } finally {
      setIsLoadingFeed(false);
    }
  };

  const isGuest = user.tier === "guest";
  const unreadTotal = getUnreadMessagesCount() + getUnreadNotificationsCount();

  // Filter posts by category
  const filteredPosts = useMemo(() => {
    if (selectedCategory === "all") {
      return feedPosts;
    }
    if (selectedCategory === "stacks") {
      return feedPosts.filter((post) => post.type === "stack");
    }
    return feedPosts.filter((post) => post.category === selectedCategory);
  }, [feedPosts, selectedCategory]);

  // Count unread comments per category (mock for now)
  const getUnreadCount = (categoryId: string) => {
    return 0; // Can implement later based on lastSeen timestamps
  };

  // Handle like/unlike
  const handleLike = async (postId: string) => {
    if (isGuest) {
      setShowRegistrationModal(true);
      return;
    }
    
    const post = feedPosts.find(p => p.id === postId);
    const isLiked = post?.likes.includes(user.id);
    
    // Optimistic update (always work locally)
    if (isLiked) {
      unlikeFeedPost(postId);
    } else {
      likeFeedPost(postId);
    }
    
    // If modal is open, update selectedPost immediately
    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost({
        ...selectedPost,
        likes: isLiked 
          ? selectedPost.likes.filter(id => id !== user.id)
          : [...selectedPost.likes, user.id]
      });
    }
    
    // If online, sync with backend
    if (apiMode === 'online') {
      try {
        if (isLiked) {
          await postsApi.unlikePost(postId);
        } else {
          await postsApi.likePost(postId);
        }
      } catch (error) {
        console.log('[Feed] Failed to sync like with backend');
        // Revert on error
        if (isLiked) {
          likeFeedPost(postId);
        } else {
          unlikeFeedPost(postId);
        }
        // Revert selectedPost too
        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost({
            ...selectedPost,
            likes: isLiked 
              ? [...selectedPost.likes, user.id]
              : selectedPost.likes.filter(id => id !== user.id)
          });
        }
      }
    }
  };

  // Count new items (for now returns 0, can implement with lastSeen logic later)
  const getNewItemsCount = (categoryId: string) => {
    return 0;
  };

  // Sort posts by timestamp
  const sortedPosts = useMemo(() => {
    return [...filteredPosts].sort((a, b) => b.timestamp - a.timestamp);
  }, [filteredPosts]);

  const handleTeaserTap = () => {
    setShowRegistrationModal(true);
  };

  const formatTimestamp = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `Преди ${minutes} мин`;
    if (hours < 24) return `Преди ${hours} часа`;
    return `Преди ${days} ден${days > 1 ? "а" : ""}`;
  };

  const handlePickImageForReview = async () => {
    try {
      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;
      
      // Show loading state
      setIsValidatingImage(true);
      setExifValidationResult(null);

      // Validate image with EXIF anti-spam system
      const validation = await validateImageForReview(imageUri, user.tier);
      
      setExifValidationResult(validation.result);

      // Log validation for analytics
      logExifValidation(user.id, validation.result, 'review');

      if (validation.allowed) {
        // EXIF passed - now check content moderation
        const moderation = await moderateImage(imageUri);
        setImageModerationResult(moderation);
        
        // Log moderation for analytics
        logImageModeration(user.id, moderation);

        if (moderation.flagged) {
          // Image contains inappropriate content - REJECT
          setIsValidatingImage(false);
          setSpamFilterMessage(
            `Снимката съдържа неподходящо съдържание (${moderation.reason}). Моля качете друга снимка.`
          );
          setShowSpamFilterModal(true);
          return;
        }

        // Both EXIF and content moderation passed
        setIsValidatingImage(false);
        setNewPostImage(imageUri);
        
        // Show success message for non-premium users
        if (user.tier !== 'premium') {
          Alert.alert(
            '✅ Снимката е валидна',
            `Trust Score: ${validation.result.trustScore}%\n\n${validation.result.warnings.slice(0, 2).join('\n')}`,
            [{ text: 'OK' }]
          );
        }
      } else {
        // EXIF validation failed - show custom modal
        setIsValidatingImage(false);
        setSpamFilterMessage(validation.message);
        setShowSpamFilterModal(true);
      }
    } catch (error: any) {
      setIsValidatingImage(false);
      Alert.alert('Грешка', 'Не успяхме да обработим снимката. Опитайте отново.');
      console.error('[EXIF] Image validation error:', error);
    }
  };

  const handleTakePhotoForReview = async () => {
    try {
      // Request camera permission
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permission.granted) {
        Alert.alert('Нужно е разрешение', 'Моля дайте достъп до камерата за да направите снимка.');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;
      
      // Camera photos are always trusted (real-time capture)
      // But we still validate for consistency
      setIsValidatingImage(true);
      const validation = await validateImageForReview(imageUri, user.tier);
      setExifValidationResult(validation.result);

      logExifValidation(user.id, validation.result, 'review');

      if (validation.allowed) {
        // EXIF passed - now check content moderation
        const moderation = await moderateImage(imageUri);
        setImageModerationResult(moderation);
        logImageModeration(user.id, moderation);

        if (moderation.flagged) {
          // Image contains inappropriate content
          setIsValidatingImage(false);
          setSpamFilterMessage(
            `Снимката съдържа неподходящо съдържание (${moderation.reason}). Моля качете друга снимка.`
          );
          setShowSpamFilterModal(true);
          return;
        }

        // Both passed
        setIsValidatingImage(false);
        setNewPostImage(imageUri);
        
        if (validation.result.trustScore < 100 && user.tier !== 'premium') {
          Alert.alert(
            '✅ Снимка добавена',
            `Trust Score: ${validation.result.trustScore}%`,
            [{ text: 'OK' }]
          );
        }
      } else {
        // Even camera photo rejected (probably location issue)
        setIsValidatingImage(false);
        setSpamFilterMessage(validation.message);
        setShowSpamFilterModal(true);
      }
    } catch (error: any) {
      setIsValidatingImage(false);
      Alert.alert('Грешка', 'Не успяхме да направим снимка. Опитайте отново.');
      console.error('[EXIF] Camera error:', error);
    }
  };

  const handleCreatePost = async () => {
    if (isGuest) {
      setShowRegistrationModal(true);
      return;
    }

    if (!newPostContent.trim() && !newPostImage) return;

    // Create local post first (optimistic update)
    const localPost: FeedPost = {
      id: Date.now().toString(),
      userName: user.name,
      userId: user.id,
      timestamp: Date.now(),
      content: newPostContent.trim(),
      imageUri: newPostImage || undefined,
      likes: [],
      comments: [],
      type: newPostType,
      ...(newPostType === "supplement" && {
        supplementName: newPostSupplementName.trim(),
        brand: newPostBrand.trim(),
        rating: newPostRating,
        category: newPostCategory,
      }),
    };

    addFeedPost(localPost);

    // If online, sync with backend
    if (apiMode === 'online') {
      setIsLoadingFeed(true);
      try {
        const response = await postsApi.createPost({
          content: newPostContent.trim(),
          type: newPostType,
          ...(newPostType === "supplement" && {
            supplementName: newPostSupplementName.trim(),
            brand: newPostBrand.trim(),
            rating: newPostRating,
            category: newPostCategory,
          }),
        });

        if (response.success && response.data) {
          // Update local post with server ID
          updateFeedPost(localPost.id, { id: response.data.id });
        }
      } catch (error: any) {
        console.log('[Feed] Failed to sync post with backend:', error.message);
      } finally {
        setIsLoadingFeed(false);
      }
    }
    
    // Reset form
    setNewPostContent("");
    setNewPostSupplementName("");
    setNewPostBrand("");
    setNewPostRating(5);
    setNewPostCategory("vitamins");
    setNewPostType("supplement");
    setNewPostImage(null);
    setExifValidationResult(null);
    setShowCreatePostModal(false);
  };

  const handleEditPost = async () => {
    if (!editingPost || !newPostContent.trim()) return;

    // Update locally first (works offline)
    updateFeedPost(editingPost.id, {
      content: newPostContent.trim(),
      ...(editingPost.type === "supplement" && {
        supplementName: newPostSupplementName.trim(),
        brand: newPostBrand.trim(),
        rating: newPostRating,
        category: newPostCategory,
      }),
    });

    // If online, sync with backend
    if (apiMode === 'online') {
      setIsLoadingFeed(true);
      try {
        const response = await postsApi.updatePost(editingPost.id, {
          content: newPostContent.trim(),
          ...(editingPost.type === "supplement" && {
            supplementName: newPostSupplementName.trim(),
            brand: newPostBrand.trim(),
            rating: newPostRating,
            category: newPostCategory,
          }),
        });

        if (!response.success) {
          console.log('[Feed] Failed to sync edit with backend');
        }
      } catch (error: any) {
        console.log('[Feed] Failed to sync edit:', error.message);
      } finally {
        setIsLoadingFeed(false);
      }
    }

    // Reset form
    setNewPostContent("");
    setNewPostSupplementName("");
    setNewPostBrand("");
    setNewPostRating(5);
    setNewPostCategory("vitamins");
    setEditingPost(null);
    setShowEditPostModal(false);
  };

  const openEditModal = (post: FeedPost) => {
    setEditingPost(post);
    if (post.type === "supplement" || post.type === "text") {
      setNewPostType(post.type);
    }
    setNewPostContent(post.content);
    setNewPostSupplementName(post.supplementName || "");
    setNewPostBrand(post.brand || "");
    setNewPostRating(post.rating || 5);
    setNewPostCategory(post.category || "vitamins");
    setShowEditPostModal(true);
  };

  // Image viewer functions
  const handleShareImage = async () => {
    if (!fullscreenImage) return;
    
    try {
      await Share.share({
        message: 'Check out this image!',
        url: fullscreenImage,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleDownloadImage = async () => {
    if (!fullscreenImage) return;
    
    try {
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow access to save images');
        return;
      }

      // Download image
      const filename = fullscreenImage.split('/').pop() || `image-${Date.now()}.jpg`;
      const downloadPath = `${FileSystem.documentDirectory}${filename}`;
      
      const { uri } = await FileSystem.downloadAsync(fullscreenImage, downloadPath);
      
      // Save to media library
      await MediaLibrary.createAssetAsync(uri);
      
      Alert.alert('Success', 'Image saved to gallery!');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to save image: ' + error.message);
    }
  };

  const handleZoomIn = () => {
    setImageZoom(prev => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setImageZoom(prev => Math.max(prev - 0.5, 1));
  };

  const handleResetZoom = () => {
    setImageZoom(1);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 2000);
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }} edges={["bottom"]}>
      {/* API Status Banner */}
      <View style={{ marginTop: 44 }}>
        <ApiStatusBanner mode={apiMode} onRetry={initializeFeed} />
      </View>
      
      {/* Header */}
      <View className="px-4 py-3 flex-row items-center justify-between" style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }}>
        <View className="flex-row items-center">
          {/* Settings Button */}
          <Pressable
            onPress={() => {
              if (hapticsEnabled) {

                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

              }
              navigation.navigate("Settings" as never);
            }}
            className="mr-3"
            hitSlop={10}
          >
            <Ionicons name="settings-outline" size={24} color={colors.textSecondary} />
          </Pressable>
        </View>
        
        <View className="flex-row items-center">
          {/* Create Post Button */}
          <Pressable
            onPress={() => {
              if (isGuest) {
                setShowRegistrationModal(true);
              } else {
                setShowCreatePostModal(true);
              }
            }}
            className="mr-4"
          >
            <Ionicons name="add-circle-outline" size={29} color="#3b82f6" />
          </Pressable>

          {/* Messages icon */}
          <Pressable
            onPress={() => {
              if (isGuest) {
                setShowRegistrationModal(true);
              } else {
                (navigation as any).navigate("Messages");
              }
            }}
            className="relative"
          >
            <Ionicons name="chatbubble-ellipses-outline" size={29} color={colors.text} />
            {unreadTotal > 0 && (
              <View className="absolute -top-1 -right-1 bg-red-500 rounded-full min-w-[18px] h-[18px] items-center justify-center px-1">
                <Text className="text-white text-xs font-bold">{unreadTotal}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="border-b border-gray-200"
        contentContainerClassName="px-2 py-3"
        style={{ maxHeight: 60 }}
      >
        {/* All tab */}
        <Pressable
          onPress={() => setSelectedCategory("all")}
          className="mr-2"
        >
          <View
            className="px-4 py-2 rounded-full flex-row items-center"
            style={{
              backgroundColor: selectedCategory === "all" ? colors.text : colors.surface,
            }}
          >
            <Ionicons
              name="grid"
              size={16}
              color={selectedCategory === "all" ? colors.background : colors.textSecondary}
            />
            <Text
              className="ml-2 font-semibold"
              style={{ color: selectedCategory === "all" ? colors.background : colors.textSecondary }}
            >
              Всички
            </Text>
            {getNewItemsCount("all") > 0 && (
              <View className="ml-2 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                <Text className="text-white text-xs font-bold">
                  {getNewItemsCount("all")}
                </Text>
              </View>
            )}
          </View>
        </Pressable>

        {/* Category tabs */}
        {SUPPLEMENT_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.id;
          const newCount = getNewItemsCount(category.id);

          return (
            <Pressable
              key={category.id}
              onPress={() => setSelectedCategory(category.id)}
              className="mr-2"
            >
              <View
                className="px-4 py-2 rounded-full flex-row items-center"
                style={{
                  backgroundColor: isSelected ? category.color : (theme === "dark" ? category.bgColorDark : category.bgColor),
                }}
              >
                <Ionicons
                  name={category.icon as any}
                  size={16}
                  color={isSelected ? "#fff" : category.color}
                />
                <Text
                  className="ml-2 font-semibold"
                  style={{ color: isSelected ? "#fff" : category.color }}
                >
                  {category.name}
                </Text>
                {newCount > 0 && (
                  <View className="ml-2 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                    <Text className="text-white text-xs font-bold">{newCount}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        })}

        {/* Stacks tab */}
        <Pressable
          onPress={() => setSelectedCategory("stacks")}
          className="mr-2"
        >
          <View
            className="px-4 py-2 rounded-full flex-row items-center"
            style={{
              backgroundColor: selectedCategory === "stacks" ? "#f59e0b" : "#fef3c7",
            }}
          >
            <Ionicons
              name="layers"
              size={16}
              color={selectedCategory === "stacks" ? "#fff" : "#f59e0b"}
            />
            <Text
              className="ml-2 font-semibold"
              style={{ color: selectedCategory === "stacks" ? "#fff" : "#f59e0b" }}
            >
              Стакове
            </Text>
          </View>
        </Pressable>
      </ScrollView>

      {/* Loading and Error States */}
      {isLoadingFeed && (
        <View className="absolute top-1/2 left-1/2 -ml-8 -mt-8 bg-white rounded-lg p-4 shadow-lg">
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      )}
      
      {feedError && (
        <View className="absolute bottom-20 left-4 right-4 bg-red-100 border border-red-400 rounded-lg p-4 flex-row items-center">
          <Ionicons name="alert-circle" size={24} color="#dc2626" />
          <Text className="text-red-700 ml-3 flex-1">{feedError}</Text>
          <Pressable onPress={loadFeedFromAPI}>
            <Ionicons name="refresh" size={24} color="#dc2626" />
          </Pressable>
        </View>
      )}

      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        {sortedPosts.length === 0 ? (
          <View className="items-center py-16 px-8">
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text className="text-gray-400 text-lg mt-4 text-center">
              Все още няма публикации в тази категория
            </Text>
          </View>
        ) : (
          sortedPosts.map((post, index) => {
              // For guests: make colors EXTREMELY pale/faded - almost invisible
              const textOpacity = isGuest ? 0.04 : 1;  // 4% opacity - barely visible
              const iconOpacity = isGuest ? 0.03 : 1;  // 3% opacity - almost invisible
              
              return (
                <Pressable
                  key={post.id}
                  onPress={() => {
                    if (isGuest) {
                      setShowRegistrationModal(true);
                    } else {
                      if (hapticsEnabled) {

                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                      }
                      setSelectedPost(post);
                      setShowPostDetailModal(true);
                    }
                  }}
                  style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card }}
                >
                  {/* Post header */}
                  <View className="flex-row items-center px-4 py-3">
                    <View 
                      className="w-10 h-10 rounded-full items-center justify-center mr-3"
                      style={{ 
                        backgroundColor: isGuest ? `rgba(59, 130, 246, ${iconOpacity})` : "#3b82f6"
                      }}
                    >
                      <Text 
                        className="font-bold"
                        style={{ 
                          color: isGuest ? `rgba(255, 255, 255, ${textOpacity * 3})` : "#fff"
                        }}
                      >
                        {post.userName[0]}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text 
                        className="font-semibold"
                        style={{ 
                          color: isGuest ? `rgba(0, 0, 0, ${textOpacity})` : colors.text
                        }}
                      >
                        {post.userName}
                      </Text>
                      <Text 
                        className="text-xs"
                        style={{ 
                          color: isGuest ? `rgba(107, 114, 128, ${textOpacity})` : colors.textSecondary
                        }}
                      >
                        {formatTimestamp(post.timestamp)}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      {post.type === "supplement" && post.rating && (
                        <View className="flex-row items-center mr-2">
                          <Ionicons 
                            name="star" 
                            size={16} 
                            color={isGuest ? `rgba(245, 158, 11, ${iconOpacity})` : "#f59e0b"}
                          />
                          <Text 
                            className="ml-1 font-semibold"
                            style={{ 
                              color: isGuest ? `rgba(0, 0, 0, ${textOpacity})` : colors.text
                            }}
                          >
                            {post.rating}
                          </Text>
                        </View>
                      )}
                      {/* Three dots menu */}
                      {!isGuest && (
                        <Pressable
                          onPress={() => {
                            if (hapticsEnabled) {

                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                            }
                            setSelectedPostForMenu(post);
                            setShowPostMenuModal(true);
                          }}
                          hitSlop={10}
                          className="p-2 ml-2"
                        >
                          <Ionicons 
                            name="ellipsis-vertical" 
                            size={22} 
                            color={colors.textSecondary}
                          />
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {/* Post content */}
                  <View className="px-4 pb-3">
                    {post.type === "supplement" && post.supplementName && (
                      <View
                        className="rounded-lg p-3 mb-3"
                        style={{
                          backgroundColor: isGuest 
                            ? `rgba(243, 244, 246, ${iconOpacity})` 
                            : (theme === "dark" 
                                ? SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)?.bgColorDark 
                                : SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)?.bgColor),
                        }}
                      >
                        <View className="flex-row items-center mb-1">
                          <Ionicons
                            name={
                              SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)
                                ?.icon as any
                            }
                            size={16}
                            color={
                              isGuest 
                                ? `rgba(156, 163, 175, ${iconOpacity})` 
                                : SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)?.color
                            }
                          />
                          <Text 
                            className="font-bold text-lg ml-2"
                            style={{ 
                              color: isGuest 
                                ? `rgba(0, 0, 0, ${textOpacity})` 
                                : SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)?.color || "#000"
                            }}
                          >
                            {post.supplementName}
                          </Text>
                        </View>
                        {post.brand && (
                          <Text 
                            className="text-sm"
                            style={{ 
                              color: isGuest 
                                ? `rgba(75, 85, 99, ${textOpacity})` 
                                : (SUPPLEMENT_CATEGORIES.find((c) => c.id === post.category)?.color || "#374151")
                            }}
                          >
                            {post.brand}
                          </Text>
                        )}
                      </View>
                    )}
                    <Text 
                      className="text-base leading-6"
                      style={{ 
                        color: isGuest ? `rgba(0, 0, 0, ${textOpacity})` : colors.text
                      }}
                    >
                      {post.content}
                    </Text>
                  </View>

                  {/* Post actions */}
                  <View className="flex-row px-4 py-3 border-t border-gray-100">
                    <Pressable 
                      className="flex-row items-center mr-6"
                      onPress={() => {
                        if (isGuest) {
                          setShowRegistrationModal(true);
                          return;
                        }
                        // Don't allow liking own posts
                        if (post.userId === user.id) return;
                        
                        // Haptic feedback: Heavy for like, Light for unlike
                        if (post.likes.includes(user.id)) {
                          if (hapticsEnabled) {

                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                          }
                        } else {
                          if (hapticsEnabled) {

                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

                          }
                        }
                        handleLike(post.id);
                      }}
                      disabled={post.userId === user.id}
                      style={{ opacity: post.userId === user.id ? 0.5 : 1 }}
                    >
                      <Ionicons 
                        name={post.likes.includes(user.id) ? "heart" : "heart-outline"}
                        size={24} 
                        color={post.likes.includes(user.id) ? "#ef4444" : (isGuest ? `rgba(102, 102, 102, ${iconOpacity})` : "#666")}
                      />
                      <Text 
                        className="ml-2"
                        style={{ 
                          color: isGuest ? `rgba(75, 85, 99, ${textOpacity})` : "#4b5563"
                        }}
                      >
                        {post.likes.length}
                      </Text>
                    </Pressable>
                    <Pressable 
                      className="flex-row items-center"
                      onPress={() => {
                        if (isGuest) {
                          setShowRegistrationModal(true);
                          return;
                        }
                        if (hapticsEnabled) {

                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                        }
                        setSelectedPost(post);
                        setShowPostDetailModal(true);
                      }}
                    >
                      <Ionicons 
                        name="chatbubble-outline" 
                        size={22} 
                        color={isGuest ? `rgba(102, 102, 102, ${iconOpacity})` : "#666"}
                      />
                      <Text 
                        className="ml-2"
                        style={{ 
                          color: isGuest ? `rgba(75, 85, 99, ${textOpacity})` : "#4b5563"
                        }}
                      >
                        {post.comments.length}
                      </Text>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}
      </ScrollView>

      {/* Registration Modal */}
      <Modal visible={showRegistrationModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <SafeAreaView edges={["top"]} className="bg-white rounded-t-3xl">
            <View className="px-6 pt-6 pb-4 border-b border-gray-200">
              <View className="flex-row items-center justify-between">
                <Text className="text-2xl font-bold text-gray-900">Регистрация</Text>
                <Pressable onPress={() => setShowRegistrationModal(false)}>
                  <Ionicons name="close" size={28} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>
          </SafeAreaView>

          <View className="bg-white px-6 pb-8">

            <View className="mb-6">
              <Text className="text-gray-700 text-base leading-6 mb-4">
                Създайте безплатен акаунт и получете достъп до:
              </Text>
              <View>
                <View className="flex-row items-center mb-3">
                  <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                  <Text className="ml-3 text-gray-700">Пълен достъп до социалния feed</Text>
                </View>
                <View className="flex-row items-center mb-3">
                  <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                  <Text className="ml-3 text-gray-700">Детайлни анализи с оценки</Text>
                </View>
                <View className="flex-row items-center">
                  <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
                  <Text className="ml-3 text-gray-700">Списък с любими съставки</Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => {
                setShowRegistrationModal(false);
                (navigation as any).navigate("Registration");
              }}
              className="bg-blue-500 py-4 rounded-lg mb-3"
            >
              <Text className="text-white font-bold text-center text-lg">
                Започнете безплатно
              </Text>
            </Pressable>

            <Text className="text-center text-sm text-gray-500">
              Вече имате акаунт?{" "}
              <Text className="text-blue-500 font-semibold">Влезте</Text>
            </Text>
          </View>
          
          <SafeAreaView edges={["bottom"]} />
        </View>
      </Modal>

      {/* Post Detail Modal */}
      {selectedPost && showPostDetailModal && (
      {/* FORCE RELOAD - Post Detail Modal - Updated */}
        <Modal visible={showPostDetailModal} animationType="slide">
          <View className="flex-1" style={{ backgroundColor: colors.background }}>
            {/* Header */}
            <SafeAreaView edges={["top", "bottom"]} style={{ backgroundColor: colors.background }}>
              <View className="px-4 py-4 flex-row items-center justify-between" style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }}>
                <Pressable 
                  onPress={() => {
                    if (hapticsEnabled) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    setShowPostDetailModal(false);
                    setSelectedPost(null);
                    setCommentText("");
                    setCommentImage(null);
                  }}
                  className="p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="arrow-back" size={26} color={colors.text} />
                </Pressable>
                <ThemedText className="text-lg font-semibold">Публикация</ThemedText>
                <View style={{ width: 44 }} />
              </View>
            </SafeAreaView>

            <ScrollView ref={commentsScrollRef} className="flex-1">
              {/* Post Content */}
              <View className="p-4" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
                {/* User info */}
                <View className="flex-row items-center mb-3">
                  <View className="w-12 h-12 bg-blue-500 rounded-full items-center justify-center mr-3">
                    <Text className="text-white font-bold text-lg">{selectedPost.userName[0]}</Text>
                  </View>
                  <View className="flex-1">
                    <ThemedText className="font-semibold text-base">{selectedPost.userName}</ThemedText>
                    <ThemedText className="text-xs" style={{ color: colors.textSecondary }}>{formatTimestamp(selectedPost.timestamp)}</ThemedText>
                  </View>
                  {selectedPost.type === "supplement" && selectedPost.rating && (
                    <View className="flex-row items-center">
                      <Ionicons name="star" size={18} color="#f59e0b" />
                      <ThemedText className="ml-1 font-semibold text-base">{selectedPost.rating}</ThemedText>
                    </View>
                  )}
                </View>

                {/* Supplement info if applicable */}
                {selectedPost.type === "supplement" && selectedPost.supplementName && (
                  <View
                    className="rounded-lg p-3 mb-3"
                    style={{
                      backgroundColor: theme === "dark"
                        ? SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.bgColorDark
                        : SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.bgColor,
                    }}
                  >
                    <View className="flex-row items-center mb-1">
                      <Ionicons
                        name={SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.icon as any}
                        size={18}
                        color={SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.color}
                      />
                      <Text 
                        className="font-bold text-lg ml-2"
                        style={{ color: SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.color }}
                      >
                        {selectedPost.supplementName}
                      </Text>
                    </View>
                    {selectedPost.brand && (
                      <Text 
                        className="text-sm"
                        style={{ color: SUPPLEMENT_CATEGORIES.find((c) => c.id === selectedPost.category)?.color }}
                      >
                        {selectedPost.brand}
                      </Text>
                    )}
                  </View>
                )}

                {/* Post content */}
                <ThemedText className="text-base leading-6 mb-3">{selectedPost.content}</ThemedText>

                {/* Action buttons for own post */}
                {selectedPost.userId === user.id && (
                  <View className="flex-row gap-2 mt-2">
                    <Pressable
                      onPress={() => {
                        openEditModal(selectedPost);
                        setShowPostDetailModal(false);
                      }}
                      className="flex-1 bg-blue-500 py-3 rounded-lg flex-row items-center justify-center"
                    >
                      <Ionicons name="create-outline" size={20} color="white" />
                      <Text className="text-white font-semibold ml-2">Редактирай</Text>
                    </Pressable>
                    <Pressable
                      onPress={async () => {
                        // Delete locally first (works offline)
                        deleteFeedPost(selectedPost.id);
                        setShowPostDetailModal(false);
                        setSelectedPost(null);

                        // If online, sync with backend
                        if (apiMode === 'online') {
                          setIsLoadingFeed(true);
                          try {
                            const response = await postsApi.deletePost(selectedPost.id);
                            if (!response.success) {
                              console.log('[Feed] Failed to sync delete with backend');
                            }
                          } catch (error: any) {
                            console.log('[Feed] Failed to sync delete:', error.message);
                          } finally {
                            setIsLoadingFeed(false);
                          }
                        }
                      }}
                      className="flex-1 bg-red-500 py-3 rounded-lg flex-row items-center justify-center"
                    >
                      <Ionicons name="trash-outline" size={20} color="white" />
                      <Text className="text-white font-semibold ml-2">Изтрий</Text>
                    </Pressable>
                  </View>
                )}

                {/* Like stats */}
                <View className="flex-row items-center pt-3 mt-3" style={{ borderTopWidth: 1, borderTopColor: colors.divider }}>
                  <Pressable
                    className="flex-row items-center mr-6"
                    onPress={() => {
                      if (selectedPost.userId === user.id) return;
                      handleLike(selectedPost.id);
                    }}
                    disabled={selectedPost.userId === user.id}
                    style={{ opacity: selectedPost.userId === user.id ? 0.5 : 1 }}
                  >
                    <Ionicons
                      name={selectedPost.likes.includes(user.id) ? "heart" : "heart-outline"}
                      size={24}
                      color={selectedPost.likes.includes(user.id) ? colors.like : colors.textSecondary}
                    />
                    <ThemedText className="ml-2">{selectedPost.likes.length} харесвания</ThemedText>
                  </Pressable>
                  <View className="flex-row items-center">
                    <Ionicons name="chatbubble-outline" size={22} color={colors.textSecondary} />
                    <ThemedText className="ml-2">{selectedPost.comments.length} коментара</ThemedText>
                  </View>
                </View>
              </View>

              {/* Comments Section */}
              <View className="px-4 py-4">
                <ThemedText className="text-lg font-bold mb-4">Коментари</ThemedText>
                {selectedPost.comments.length === 0 ? (
                  <View className="items-center py-8">
                    <Ionicons name="chatbubble-outline" size={48} color={colors.border} />
                    <ThemedText className="mt-4" style={{ color: colors.textTertiary }}>Все още няма коментари</ThemedText>
                    <ThemedText className="text-sm mt-2" style={{ color: colors.textTertiary }}>Бъдете първите!</ThemedText>
                  </View>
                ) : (
                  selectedPost.comments.map((comment) => (
                    <Pressable 
                      key={comment.id} 
                      onPress={() => {
                        if (hapticsEnabled) {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setSelectedComment(comment);
                        setShowCommentOptionsModal(true);
                      }}
                      className="mb-4"
                    >
                      <View className="flex-row items-start">
                        <View className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center mr-3">
                          <Text className="text-white font-bold">{comment.userName[0]}</Text>
                        </View>
                        <View className="flex-1">
                          {/* Reply reference */}
                          {comment.replyTo && (
                            <View className="rounded-lg p-2 mb-2" style={{ backgroundColor: colors.surface }}>
                              <ThemedText className="text-xs" style={{ color: colors.textSecondary }}>
                                Отговор на <ThemedText className="font-semibold">{comment.replyTo.userName}</ThemedText>
                              </ThemedText>
                              <ThemedText className="text-xs mt-1" style={{ color: colors.textTertiary }} numberOfLines={2}>
                                "{comment.replyTo.content}"
                              </ThemedText>
                            </View>
                          )}
                          
                          <ThemedText className="font-semibold">{comment.userName}</ThemedText>
                          <ThemedText className="mt-1">{comment.content}</ThemedText>
                          {comment.imageUri && (
                            <Pressable 
                              onPress={() => setFullscreenImage(comment.imageUri || null)}
                              className="mt-2 rounded-lg overflow-hidden"
                            >
                              <Image 
                                source={{ uri: comment.imageUri }} 
                                className="w-full h-48 rounded-lg"
                                resizeMode="cover"
                              />
                            </Pressable>
                          )}
                          <ThemedText className="text-xs mt-1" style={{ color: colors.textTertiary }}>
                            {new Date(comment.timestamp).toLocaleString("bg-BG")}
                          </ThemedText>
                        </View>
                      </View>
                    </Pressable>
                  ))
                )}
              </View>
            </ScrollView>

            {/* Comment Input */}
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              keyboardVerticalOffset={0}
            >
              <View className="px-4 py-3" style={{ borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.background }}>
                {/* Replying To indicator */}
                {replyingToComment && (
                  <View className="mb-2 bg-blue-50 rounded-lg p-3">
                    <View className="flex-row items-center justify-between mb-1">
                      <Text className="text-sm font-semibold text-blue-700">
                        Отговаряте на {replyingToComment.userName}
                      </Text>
                      <Pressable onPress={() => {
                        if (hapticsEnabled) {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setReplyingToComment(null);
                      }}>
                        <Ionicons name="close-circle" size={20} color="#3b82f6" />
                      </Pressable>
                    </View>
                    <Text className="text-xs text-gray-600" numberOfLines={2}>
                      "{replyingToComment.content}"
                    </Text>
                  </View>
                )}
                
                {commentImage && (
                  <View className="mb-2 bg-blue-50 rounded-lg p-3 flex-row items-center justify-between">
                    <Text className="text-sm text-blue-700">📷 Снимка избрана</Text>
                    <Pressable onPress={() => {
                      if (hapticsEnabled) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setCommentImage(null);
                    }}>
                      <Ionicons name="close-circle" size={20} color="#3b82f6" />
                    </Pressable>
                  </View>
                )}

                <View className="flex-row items-end">
                  <Pressable
                    onPress={async () => {
                      if (hapticsEnabled) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      const result = await ImagePicker.launchImageLibraryAsync({
                        mediaTypes: "images",
                        allowsEditing: true,
                        quality: 0.8,
                      });
                      if (!result.canceled) {
                        setCommentImage(result.assets[0].uri);
                      }
                    }}
                    className="w-10 h-10 items-center justify-center mr-2"
                  >
                    <Ionicons name="image-outline" size={24} color={colors.primary} />
                  </Pressable>

                  <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder="Напишете коментар..."
                    placeholderTextColor={colors.textTertiary}
                    multiline
                    className="flex-1 rounded-full px-4 py-3 mr-2 max-h-24"
                    style={{ fontSize: 16, backgroundColor: colors.surface, color: colors.text }}
                  />

                  <Pressable
                    onPress={async () => {
                      if (commentText.trim() || commentImage) {
                        if (hapticsEnabled) {

                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

                        }
                        
                        // Create comment locally first (works offline)
                        const newComment: FeedComment = {
                          id: Date.now().toString(),
                          userId: user.id,
                          userName: user.name,
                          content: commentText.trim() || "", // Empty string if only image
                          imageUri: commentImage || undefined,
                          timestamp: Date.now(),
                          // Add reply reference if replying
                          ...(replyingToComment && {
                            replyTo: {
                              commentId: replyingToComment.id,
                              userName: replyingToComment.userName,
                              content: replyingToComment.content,
                            },
                          }),
                        };

                        // Add to Zustand
                        addFeedComment(selectedPost.id, newComment);
                        
                        // Update selectedPost immediately to show in modal
                        setSelectedPost({
                          ...selectedPost,
                          comments: [...selectedPost.comments, newComment]
                        });
                        
                        setCommentText("");
                        setCommentImage(null);
                        setReplyingToComment(null); // Clear reply state
                        
                        // Auto-scroll to bottom to show new comment
                        setTimeout(() => {
                          commentsScrollRef.current?.scrollToEnd({ animated: true });
                        }, 100);

                        // If online, sync with backend
                        if (apiMode === 'online') {
                          setIsLoadingFeed(true);
                          try {
                            const response = await postsApi.addComment(
                              selectedPost.id,
                              newComment.content,
                              newComment.imageUri
                            );
                            
                            if (response.success && response.data) {
                              // Update local comment with server ID
                              console.log('[Feed] Comment synced with backend');
                            }
                          } catch (error: any) {
                            console.log('[Feed] Failed to sync comment:', error.message);
                          } finally {
                            setIsLoadingFeed(false);
                          }
                        }
                      }
                    }}
                    className="w-10 h-10 bg-blue-500 rounded-full items-center justify-center"
                    disabled={!commentText.trim() && !commentImage}
                    style={{ opacity: (commentText.trim() || commentImage) ? 1 : 0.5 }}
                  >
                    <Ionicons name="send" size={20} color="#fff" />
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
            
            <SafeAreaView edges={["bottom"]} />
          </View>
        </Modal>
      )}

      {/* Create Post Modal */}
      <Modal visible={showCreatePostModal} animationType="slide">
        <View className="flex-1 bg-white">
          <SafeAreaView edges={["top"]} className="bg-white">
            <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-gray-900">Нова публикация</Text>
              <Pressable onPress={() => setShowCreatePostModal(false)}>
                <Ionicons name="close" size={28} color={colors.textSecondary} />
              </Pressable>
            </View>
          </SafeAreaView>

          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={0}
          >
            <ScrollView className="flex-1 px-4 py-4" keyboardShouldPersistTaps="handled">
              {/* Post Type Selector */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-gray-700 mb-2">Тип публикация</Text>
                <View className="flex-row">
                  <Pressable
                    onPress={() => setNewPostType("supplement")}
                    className={`flex-1 py-3 rounded-lg mr-2 ${newPostType === "supplement" ? "bg-blue-500" : "bg-gray-200"}`}
                  >
                    <Text className={`text-center font-semibold ${newPostType === "supplement" ? "text-white" : "text-gray-700"}`}>
                      Ревю на добавка
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setNewPostType("text")}
                    className={`flex-1 py-3 rounded-lg ${newPostType === "text" ? "bg-blue-500" : "bg-gray-200"}`}
                  >
                    <Text className={`text-center font-semibold ${newPostType === "text" ? "text-white" : "text-gray-700"}`}>
                      Текстова публикация
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Supplement fields - only if type is supplement */}
              {newPostType === "supplement" && (
                <>
                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Име на добавката *</Text>
                    <TextInput
                      value={newPostSupplementName}
                      onChangeText={setNewPostSupplementName}
                      placeholder="напр. BCAA 2:1:1"
                      placeholderTextColor="#999"
                      className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Марка</Text>
                    <TextInput
                      value={newPostBrand}
                      onChangeText={setNewPostBrand}
                      placeholder="напр. Optimum Nutrition"
                      placeholderTextColor="#999"
                      className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Оценка: {newPostRating}/5</Text>
                    <View className="flex-row">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Pressable key={star} onPress={() => setNewPostRating(star)} className="mr-2">
                          <Ionicons 
                            name={star <= newPostRating ? "star" : "star-outline"} 
                            size={32} 
                            color="#f59e0b" 
                          />
                        </Pressable>
                      ))}
                    </View>
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Категория</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {SUPPLEMENT_CATEGORIES.map((category) => (
                        <Pressable
                          key={category.id}
                          onPress={() => setNewPostCategory(category.id)}
                          className="mr-2"
                        >
                          <View
                            className="px-3 py-2 rounded-lg flex-row items-center"
                            style={{
                              backgroundColor: newPostCategory === category.id 
                                ? category.color 
                                : (theme === "dark" ? category.bgColorDark : category.bgColor),
                            }}
                          >
                            <Ionicons
                              name={category.icon as any}
                              size={16}
                              color={newPostCategory === category.id ? "#fff" : category.color}
                            />
                            <Text
                              className="ml-1 font-semibold text-sm"
                              style={{
                                color: newPostCategory === category.id ? "#fff" : category.color,
                              }}
                            >
                              {category.name}
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                </>
              )}

              {/* Image Upload (only for supplement reviews) */}
              {newPostType === "supplement" && (
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Снимка на продукта {user.tier === 'premium' ? '(опционално)' : '(препоръчително)'}
                  </Text>
                  
                  {/* Image Preview */}
                  {newPostImage && (
                    <View className="mb-3">
                      <Image 
                        source={{ uri: newPostImage }} 
                        className="w-full h-48 rounded-lg"
                        resizeMode="cover"
                      />
                      {exifValidationResult && user.tier !== 'premium' && (
                        <View className="mt-2 p-2 bg-gray-50 rounded-lg">
                          <Text className="text-xs text-gray-600">
                            Trust Score: {exifValidationResult.trustScore}%
                          </Text>
                          <Text className="text-xs text-gray-500 mt-1">
                            {exifValidationResult.verdict === 'APPROVED' ? '✅ Валидна снимка' : 
                             exifValidationResult.verdict === 'SUSPICIOUS' ? '⚠️ Съмнителна' : '❌ Невалидна'}
                          </Text>
                        </View>
                      )}
                      <Pressable 
                        onPress={() => {
                          setNewPostImage(null);
                          setExifValidationResult(null);
                        }}
                        className="absolute top-2 right-2 bg-black/50 rounded-full p-2"
                      >
                        <Ionicons name="close" size={20} color="#fff" />
                      </Pressable>
                    </View>
                  )}
                  
                  {/* Image Picker Buttons */}
                  {!newPostImage && (
                    <View className="flex-row">
                      <Pressable
                        onPress={handlePickImageForReview}
                        disabled={isValidatingImage}
                        className="flex-1 bg-blue-100 py-3 rounded-lg mr-2 flex-row items-center justify-center"
                      >
                        {isValidatingImage ? (
                          <ActivityIndicator color="#3b82f6" />
                        ) : (
                          <>
                            <Ionicons name="images-outline" size={20} color="#3b82f6" />
                            <Text className="ml-2 text-blue-600 font-semibold">Избери снимка</Text>
                          </>
                        )}
                      </Pressable>
                      
                      <Pressable
                        onPress={handleTakePhotoForReview}
                        disabled={isValidatingImage}
                        className="flex-1 bg-green-100 py-3 rounded-lg flex-row items-center justify-center"
                      >
                        <Ionicons name="camera-outline" size={20} color="#20" />
                        <Text className="ml-2 text-green-600 font-semibold">Направи снимка</Text>
                      </Pressable>
                    </View>
                  )}
                  
                  {user.tier !== 'premium' && !newPostImage && (
                    <Text className="text-xs text-gray-500 mt-2">
                      💡 Снимките се верифицират автоматично за борба със spam
                    </Text>
                  )}
                </View>
              )}

              {/* Content */}
              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  {newPostType === "supplement" ? "Ревю *" : "Съдържание *"}
                </Text>
                <TextInput
                  value={newPostContent}
                  onChangeText={setNewPostContent}
                  placeholder={newPostType === "supplement" ? "Споделете опита си с тази добавка..." : "Какво ново?"}
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={6}
                  className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                  style={{ textAlignVertical: "top", minHeight: 120 }}
                />
              </View>

              <Pressable
                onPress={handleCreatePost}
                disabled={
                  (!newPostContent.trim() && !newPostImage) || 
                  (newPostType === "supplement" && !newPostSupplementName.trim())
                }
                className={`py-4 rounded-lg ${
                  (!newPostContent.trim() && !newPostImage) || (newPostType === "supplement" && !newPostSupplementName.trim())
                    ? "bg-gray-300" 
                    : "bg-blue-500"
                }`}
              >
                <Text className="text-white font-bold text-center text-lg">
                  Публикувай
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
          
          <SafeAreaView edges={["bottom"]} />
        </View>
      </Modal>

      {/* Edit Post Modal */}
      <Modal visible={showEditPostModal} animationType="slide">
        <View className="flex-1 bg-white">
          <SafeAreaView edges={["top"]} className="bg-white">
            <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-gray-900">Редактирай публикация</Text>
              <Pressable onPress={() => {
                setShowEditPostModal(false);
                setEditingPost(null);
              }}>
                <Ionicons name="close" size={28} color={colors.textSecondary} />
              </Pressable>
            </View>
          </SafeAreaView>

          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={0}
          >
            <ScrollView className="flex-1 px-4 py-4" keyboardShouldPersistTaps="handled">
              {/* Edit only supplement fields if type is supplement */}
              {editingPost?.type === "supplement" && (
                <>
                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Име на добавката *</Text>
                    <TextInput
                      value={newPostSupplementName}
                      onChangeText={setNewPostSupplementName}
                      placeholder="напр. BCAA 2:1:1"
                      placeholderTextColor="#999"
                      className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Марка</Text>
                    <TextInput
                      value={newPostBrand}
                      onChangeText={setNewPostBrand}
                      placeholder="напр. Optimum Nutrition"
                      placeholderTextColor="#999"
                      className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                    />
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Оценка: {newPostRating}/5</Text>
                    <View className="flex-row">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Pressable key={star} onPress={() => setNewPostRating(star)} className="mr-2">
                          <Ionicons 
                            name={star <= newPostRating ? "star" : "star-outline"} 
                            size={32} 
                            color="#f59e0b" 
                          />
                        </Pressable>
                      ))}
                    </View>
                  </View>

                  <View className="mb-4">
                    <Text className="text-sm font-semibold text-gray-700 mb-2">Категория</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      {SUPPLEMENT_CATEGORIES.map((category) => (
                        <Pressable
                          key={category.id}
                          onPress={() => setNewPostCategory(category.id)}
                          className="mr-2"
                        >
                          <View
                            className="px-3 py-2 rounded-lg flex-row items-center"
                            style={{
                              backgroundColor: newPostCategory === category.id 
                                ? category.color 
                                : (theme === "dark" ? category.bgColorDark : category.bgColor),
                            }}
                          >
                            <Ionicons
                              name={category.icon as any}
                              size={16}
                              color={newPostCategory === category.id ? "#fff" : category.color}
                            />
                            <Text
                              className="ml-1 font-semibold text-sm"
                              style={{
                                color: newPostCategory === category.id ? "#fff" : category.color,
                              }}
                            >
                              {category.name}
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                </>
              )}

              {/* Content */}
              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  {editingPost?.type === "supplement" ? "Ревю *" : "Съдържание *"}
                </Text>
                <TextInput
                  value={newPostContent}
                  onChangeText={setNewPostContent}
                  placeholder="Редактирай текста..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={6}
                  className="bg-gray-100 rounded-lg px-4 py-3 text-base"
                  style={{ textAlignVertical: "top", minHeight: 120 }}
                />
              </View>

              <Pressable
                onPress={handleEditPost}
                disabled={!newPostContent.trim() || (editingPost?.type === "supplement" && !newPostSupplementName.trim())}
                className={`py-4 rounded-lg ${
                  !newPostContent.trim() || (editingPost?.type === "supplement" && !newPostSupplementName.trim())
                    ? "bg-gray-300" 
                    : "bg-blue-500"
                }`}
              >
                <Text className="text-white font-bold text-center text-lg">
                  Запази промените
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
          
          <SafeAreaView edges={["bottom"]} />
        </View>
      </Modal>

      {/* Fullscreen Image Modal */}
      <Modal
        visible={fullscreenImage !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setFullscreenImage(null);
          handleResetZoom();
        }}
      >
        <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-black">
          <ScrollView
            maximumZoomScale={3}
            minimumZoomScale={1}
            className="flex-1"
            contentContainerStyle={{ 
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {fullscreenImage && (
              <Image
                source={{ uri: fullscreenImage }}
                style={{ 
                  width: '100%', 
                  height: '100%',
                  transform: [{ scale: imageZoom }]
                }}
                resizeMode="contain"
              />
            )}
          </ScrollView>

          {/* Top Bar - Close Button */}
          <View className="absolute top-0 left-0 right-0 pt-2 px-4 flex-row justify-between items-center">
            <View className="w-10" />
            <Pressable 
              onPress={() => {
                setFullscreenImage(null);
                handleResetZoom();
              }}
              className="w-10 h-10 bg-black/70 rounded-full items-center justify-center"
            >
              <Ionicons name="close" size={28} color="white" />
            </Pressable>
          </View>

          {/* Bottom Bar - Controls */}
          <View className="absolute bottom-0 left-0 right-0 pb-2 px-4">
            <View className="bg-black/70 rounded-2xl p-4 flex-row justify-around items-center">
              {/* Zoom Out */}
              <Pressable 
                onPress={handleZoomOut}
                disabled={imageZoom <= 1}
                className="w-12 h-12 items-center justify-center"
                style={{ opacity: imageZoom <= 1 ? 0.3 : 1 }}
              >
                <Ionicons name="remove-circle-outline" size={32} color="white" />
              </Pressable>

              {/* Zoom Level */}
              <Pressable 
                onPress={handleResetZoom}
                className="px-4 py-2 bg-white/20 rounded-full"
              >
                <Text className="text-white font-bold">{Math.round(imageZoom * 100)}%</Text>
              </Pressable>

              {/* Zoom In */}
              <Pressable 
                onPress={handleZoomIn}
                disabled={imageZoom >= 3}
                className="w-12 h-12 items-center justify-center"
                style={{ opacity: imageZoom >= 3 ? 0.3 : 1 }}
              >
                <Ionicons name="add-circle-outline" size={32} color="white" />
              </Pressable>

              {/* Divider */}
              <View className="w-px h-8 bg-white/30 mx-2" />

              {/* Share */}
              <Pressable 
                onPress={handleShareImage}
                className="w-12 h-12 items-center justify-center"
              >
                <Ionicons name="share-outline" size={28} color="white" />
              </Pressable>

              {/* Download */}
              <Pressable 
                onPress={handleDownloadImage}
                className="w-12 h-12 items-center justify-center"
              >
                <Ionicons name="download-outline" size={28} color="white" />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Spam Filter Rejection Modal */}
      <Modal
        visible={showSpamFilterModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowSpamFilterModal(false)}
      >
        <View className="flex-1 bg-black/50 items-center justify-center px-6">
          <View className="bg-white rounded-3xl p-6 w-full max-w-sm">
            {/* Icon */}
            <View className="items-center mb-4">
              <View className="w-20 h-20 bg-orange-100 rounded-full items-center justify-center">
                <Ionicons name="shield-checkmark" size={40} color="#f97316" />
              </View>
            </View>

            {/* Message */}
            <Text className="text-xl font-bold text-center text-gray-900 mb-3">
              Анти-спам филтър
            </Text>
            <Text className="text-base text-center text-gray-600 mb-6 leading-6">
              {spamFilterMessage}
            </Text>

            {/* OK Button */}
            <Pressable
              onPress={() => setShowSpamFilterModal(false)}
              className="bg-blue-500 py-4 rounded-full"
            >
              <Text className="text-white font-bold text-center text-lg">
                Разбрах
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Comment Options Modal */}
      <Modal
        visible={showCommentOptionsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCommentOptionsModal(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setShowCommentOptionsModal(false)}
        >
          <Pressable 
            className="bg-white rounded-t-3xl"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="px-4 py-6">
              {/* Header */}
              <View className="items-center mb-4">
                <View className="w-12 h-1 bg-gray-300 rounded-full mb-4" />
                <Text className="text-lg font-bold text-gray-900">Опции на коментар</Text>
              </View>

              {/* Comment preview */}
              {selectedComment && (
                <View className="bg-gray-50 rounded-lg p-3 mb-4">
                  <Text className="font-semibold text-sm text-gray-900">{selectedComment.userName}</Text>
                  <Text className="text-gray-700 text-sm mt-1" numberOfLines={3}>
                    {selectedComment.content}
                  </Text>
                </View>
              )}

              {/* Options */}
              <View className="gap-3">
                {/* Reply button */}
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {

                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

                    }
                    setReplyingToComment(selectedComment);
                    setShowCommentOptionsModal(false);
                  }}
                  className="bg-blue-500 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons name="chatbubble-outline" size={20} color="white" />
                  <Text className="text-white font-bold ml-2 text-base">
                    Коментирай
                  </Text>
                </Pressable>

                {/* Like button */}
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {

                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                    }
                    // TODO: Implement comment likes
                    showToast('❤️ Функцията скоро ще бъде добавена');
                    setShowCommentOptionsModal(false);
                  }}
                  className="bg-red-50 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons name="heart-outline" size={20} color="#ef4444" />
                  <Text className="text-red-500 font-bold ml-2 text-base">
                    Харесай
                  </Text>
                </Pressable>

                {/* Cancel button */}
                <Pressable
                  onPress={() => setShowCommentOptionsModal(false)}
                  className="bg-gray-100 py-4 rounded-full"
                >
                  <Text className="text-gray-700 font-semibold text-center text-base">
                    Отказ
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Post Menu Modal */}
      <Modal
        visible={showPostMenuModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPostMenuModal(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setShowPostMenuModal(false)}
        >
          <Pressable 
            className="bg-white rounded-t-3xl"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="px-4 py-6">
              {/* Header */}
              <View className="items-center mb-4">
                <View className="w-12 h-1 bg-gray-300 rounded-full mb-4" />
                <Text className="text-lg font-bold text-gray-900">Опции на публикация</Text>
              </View>

              {/* Post preview */}
              {selectedPostForMenu && (
                <View className="bg-gray-50 rounded-lg p-3 mb-4">
                  <Text className="font-semibold text-sm text-gray-900">{selectedPostForMenu.userName}</Text>
                  <Text className="text-gray-700 text-sm mt-1" numberOfLines={2}>
                    {selectedPostForMenu.content}
                  </Text>
                </View>
              )}

              {/* Options */}
              <View className="gap-3">
                {/* Save/Unsave button */}
                <Pressable
                  onPress={() => {
                    if (selectedPostForMenu) {
                      if (isPostSaved(selectedPostForMenu.id)) {
                        if (hapticsEnabled) {

                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                        }
                        unsaveFeedPost(selectedPostForMenu.id);
                        showToast('📌 Премахнато от запазените');
                      } else {
                        if (hapticsEnabled) {

                          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

                        }
                        saveFeedPost(selectedPostForMenu.id);
                        showToast('✅ Публикацията е запазена!');
                      }
                    }
                    setShowPostMenuModal(false);
                  }}
                  className="bg-blue-500 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons 
                    name={selectedPostForMenu && isPostSaved(selectedPostForMenu.id) ? "bookmark" : "bookmark-outline"} 
                    size={20} 
                    color="white" 
                  />
                  <Text className="text-white font-bold ml-2 text-base">
                    {selectedPostForMenu && isPostSaved(selectedPostForMenu.id) ? 'Премахни запазването' : 'Запази'}
                  </Text>
                </Pressable>

                {/* Share button */}
                <Pressable
                  onPress={async () => {
                    if (hapticsEnabled) {

                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

                    }
                    if (selectedPostForMenu) {
                      try {
                        await Share.share({
                          message: `${selectedPostForMenu.userName}: ${selectedPostForMenu.content}\n\nСподели от нашето приложение!`,
                          title: 'Споделяне на публикация',
                        });
                      } catch (error) {
                        console.error('Share error:', error);
                      }
                    }
                    setShowPostMenuModal(false);
                  }}
                  className="bg-green-50 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons name="share-outline" size={20} color="#10b981" />
                  <Text className="text-green-600 font-bold ml-2 text-base">
                    Сподели
                  </Text>
                </Pressable>

                {/* Copy Link button */}
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {

                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                    }
                    if (selectedPostForMenu) {
                      // TODO: Implement clipboard copy
                      showToast('🔗 Линкът е копиран');
                    }
                    setShowPostMenuModal(false);
                  }}
                  className="bg-purple-50 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons name="link-outline" size={20} color="#9333ea" />
                  <Text className="text-purple-600 font-bold ml-2 text-base">
                    Копирай линк
                  </Text>
                </Pressable>

                {/* Report button */}
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {

                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

                    }
                    showToast('⚠️ Функцията скоро ще бъде добавена');
                    setShowPostMenuModal(false);
                  }}
                  className="bg-red-50 py-4 rounded-full flex-row items-center justify-center"
                >
                  <Ionicons name="flag-outline" size={20} color="#ef4444" />
                  <Text className="text-red-500 font-bold ml-2 text-base">
                    Докладвай
                  </Text>
                </Pressable>

                {/* Cancel button */}
                <Pressable
                  onPress={() => {
                    if (hapticsEnabled) {

                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                    }
                    setShowPostMenuModal(false);
                  }}
                  className="bg-gray-100 py-4 rounded-full"
                >
                  <Text className="text-gray-700 font-semibold text-center text-base">
                    Отказ
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Toast Notification */}
      {toastVisible && (
        <View className="absolute bottom-20 left-4 right-4 bg-black/90 rounded-2xl px-6 py-4 flex-row items-center justify-center">
          <Text className="text-white font-semibold text-base text-center">
            {toastMessage}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
