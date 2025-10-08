import React, { useState } from "react";
import { useTheme } from "../utils/ThemeContext";
import { View, Text, ScrollView, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useAppStore } from "../state/appStore";

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  score: number;
  newForUser: boolean;
  analysis?: {
    benefits: string[];
    warnings: string[];
    dosage: string;
    summary: string;
  };
}

export default function DatabaseScreen() {
  const user = useAppStore((s) => s.user);
  const stacks = useAppStore((s) => s.stacks);
  const friends = useAppStore((s) => s.friends);
  const addFavorite = useAppStore((s) => s.addFavorite);
  const addSupplementToStack = useAppStore((s) => s.addSupplementToStack);
  const addMessage = useAppStore((s) => s.addMessage);
  const addProductReview = useAppStore((s) => s.addProductReview);
  const canAccessFullDatabase = useAppStore((s) => s.canAccessFullDatabase);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showStackModal, setShowStackModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const hasAccess = canAccessFullDatabase();

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Mock database products
  const mockProducts: Product[] = [
    {
      id: "1",
      name: "BCAA 2:1:1",
      brand: "Optimum Nutrition",
      category: "Аминокиселини",
      score: 92,
      newForUser: true,
      analysis: {
        benefits: [
          "Стимулира мускулния растеж",
          "Намалява мускулната умора",
          "Подобрява възстановяването след тренировка",
          "Предпазва от разграждане на мускулна маса"
        ],
        warnings: [
          "Не е подходящо за хора с бъбречни проблеми",
          "Може да взаимодейства с лекарства за диабет"
        ],
        dosage: "5-10g преди или по време на тренировка",
        summary: "BCAA съдържа три основни аминокиселини (левцин, изолевцин, валин) в съотношение 2:1:1. Този продукт е идеален за спортисти и активни хора, които искат да подобрят възстановяването и да запазят мускулната си маса."
      }
    },
    {
      id: "2",
      name: "Whey Protein Isolate",
      brand: "Dymatize",
      category: "Протеини",
      score: 88,
      newForUser: false,
      analysis: {
        benefits: [
          "Висока концентрация на протеин (90%+)",
          "Бързо усвояване",
          "Нисък процент мазнини и въглехидрати",
          "Богат на есенциални аминокиселини"
        ],
        warnings: [
          "Не е подходящо за хора с непоносимост към лактоза",
          "Алергия към млечни продукти"
        ],
        dosage: "25-30g след тренировка или като допълнение към храна",
        summary: "Whey Protein Isolate е най-чистата форма на суроватъчен протеин. Отличен избор за хора, които искат високо качество протеин без излишни калории."
      }
    },
    {
      id: "3",
      name: "Omega-3 Fish Oil",
      brand: "Nordic Naturals",
      category: "Мазнини",
      score: 95,
      newForUser: true,
      analysis: {
        benefits: [
          "Подобрява сърдечно-съдовото здраве",
          "Намалява възпаления",
          "Подобрява когнитивните функции",
          "Подпомага ставното здраве",
          "Подобрява настроението"
        ],
        warnings: [
          "Може да разредява кръвта - внимание при приемане на антикоагуланти",
          "Висока доза може да причини стомашен дискомфорт"
        ],
        dosage: "1-2 капсули дневно с храна (1000-2000mg EPA/DHA)",
        summary: "Високо качествен рибен омега-3 от скандинавски производител. Съдържа оптимални нива на EPA и DHA за максимална полза за здравето. Тествано за чистота и устойчивост."
      }
    },
  ];

  // Count new products for user (based on health profile)
  const newProductsCount = mockProducts.filter((p) => p.newForUser).length;

  if (!hasAccess) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
        <View className="px-4 py-3 border-b border-gray-200 bg-white" style={{ paddingTop: 50, height: 60 }} />

        <View className="flex-1 items-center justify-center px-8">
          <View className="bg-blue-100 w-24 h-24 rounded-full items-center justify-center mb-6">
            <Ionicons name="library" size={48} color="#3b82f6" />
          </View>
          <Text className="text-3xl font-bold text-center mb-3 text-gray-900">
            База от добавки
          </Text>
          <Text className="text-center text-gray-600 text-base leading-6 mb-4">
            Достъп до пълната база от хиляди добавки, филтрирани по вашия здравен профил
          </Text>

          <View className="bg-blue-50 rounded-lg p-4 mb-6 w-full">
            <View className="flex-row items-center mb-2">
              <Ionicons name="checkmark-circle" size={20} color="#3b82f6" />
              <Text className="ml-2 text-sm text-gray-700">Детайлни анализи на съставки</Text>
            </View>
            <View className="flex-row items-center mb-2">
              <Ionicons name="checkmark-circle" size={20} color="#3b82f6" />
              <Text className="ml-2 text-sm text-gray-700">Персонализирани препоръки</Text>
            </View>
            <View className="flex-row items-center mb-2">
              <Ionicons name="checkmark-circle" size={20} color="#3b82f6" />
              <Text className="ml-2 text-sm text-gray-700">Нотификации за нови продукти</Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="checkmark-circle" size={20} color="#3b82f6" />
              <Text className="ml-2 text-sm text-gray-700">Филтриране по здравен профил</Text>
            </View>
          </View>

          <Pressable className="bg-amber-500 px-10 py-4 rounded-xl mb-3">
            <Text className="text-white font-bold text-lg">
              Upgrade to Premium - €1.99/месец
            </Text>
          </Pressable>

          <Text className="text-center text-sm text-gray-500">
            {user.tier === "guest"
              ? "Регистрирайте се безплатно, после upgrade до Premium"
              : "Само за Premium потребители"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top", "bottom"]}>
      {/* Header with notifications */}
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-end" style={{ paddingTop: 50 }}>
        {newProductsCount > 0 && (
          <View className="bg-red-500 px-2 py-1 rounded-full min-w-[24px] items-center">
            <Text className="text-white font-bold text-xs">{newProductsCount}</Text>
          </View>
        )}
      </View>

      {/* Search bar */}
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            placeholder="Търсене по име, марка, съставка..."
            className="flex-1 ml-2 text-base"
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* New products banner */}
      {newProductsCount > 0 && (
        <View className="mx-4 my-3 bg-blue-50 rounded-lg p-4 border border-blue-200">
          <View className="flex-row items-center">
            <Ionicons name="sparkles" size={24} color="#3b82f6" />
            <View className="flex-1 ml-3">
              <Text className="font-semibold text-blue-900">
                {newProductsCount} нови продукти за вас
              </Text>
              <Text className="text-sm text-blue-700">
                Базирани на вашия здравен профил
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Product list */}
      <ScrollView className="flex-1">
        {mockProducts.map((product) => (
          <Pressable
            key={product.id}
            className="px-4 py-4 border-b border-gray-200 flex-row items-center"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedProduct(product);
            }}
          >
            {/* Product info */}
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="text-lg font-bold flex-1 text-gray-900">{product.name}</Text>
                {product.newForUser && (
                  <View className="bg-blue-500 px-2 py-0.5 rounded-full">
                    <Text className="text-white text-xs font-bold">НОВО</Text>
                  </View>
                )}
              </View>
              <Text className="text-sm text-gray-600 mb-1">{product.brand}</Text>
              <View className="flex-row items-center">
                <Text className="text-xs text-gray-500 mr-3">{product.category}</Text>
                <View className="flex-row items-center">
                  <Ionicons name="star" size={14} color="#f59e0b" />
                  <Text className="text-xs font-semibold ml-1 text-gray-900">{product.score}/100</Text>
                </View>
              </View>
            </View>

            {/* Arrow */}
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </Pressable>
        ))}
      </ScrollView>

      {/* Product Detail Modal */}
      <Modal
        visible={selectedProduct !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedProduct(null)}
      >
        {selectedProduct && (
          <View className="flex-1 bg-white">
            {/* Modal header */}
            <SafeAreaView edges={["top"]} className="bg-white">
              <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
                <Pressable onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedProduct(null);
                }} className="p-2">
                  <Ionicons name="close" size={28} color="#000" />
                </Pressable>
                <Text className="text-lg font-bold flex-1 text-center">Детайли</Text>
                <View style={{ width: 44 }} />
              </View>
            </SafeAreaView>

            <ScrollView className="flex-1">
              {/* Product header */}
              <View className="px-4 py-4 border-b border-gray-200">
                <Text className="text-2xl font-bold mb-2 text-gray-900">{selectedProduct.name}</Text>
                <Text className="text-base text-gray-600 mb-3">{selectedProduct.brand}</Text>
                
                {/* Score */}
                <View className="flex-row items-center">
                  <View
                    className="px-4 py-2 rounded-full"
                    style={{
                      backgroundColor:
                        selectedProduct.score >= 90
                          ? "#dcfce7"
                          : selectedProduct.score >= 70
                          ? "#fef3c7"
                          : "#fee2e2",
                    }}
                  >
                    <Text
                      className="font-bold text-lg"
                      style={{
                        color:
                          selectedProduct.score >= 90
                            ? "#15803d"
                            : selectedProduct.score >= 70
                            ? "#d97706"
                            : "#dc2626",
                      }}
                    >
                      {selectedProduct.score}/100
                    </Text>
                  </View>
                  <Text className="ml-3 text-sm text-gray-500">{selectedProduct.category}</Text>
                </View>
              </View>

              {/* Summary */}
              {selectedProduct.analysis && (
                <View className="px-4 py-4 border-b border-gray-200">
                  <Text className="text-base text-gray-700 leading-6">
                    {selectedProduct.analysis.summary}
                  </Text>
                </View>
              )}

              {/* Benefits */}
              {selectedProduct.analysis && selectedProduct.analysis.benefits.length > 0 && (
                <View className="px-4 py-4 border-b border-gray-200">
                  <Text className="font-bold text-lg mb-3 text-gray-900">Ползи</Text>
                  {selectedProduct.analysis.benefits.map((benefit, idx) => (
                    <View key={idx} className="flex-row items-start mb-2">
                      <Ionicons name="checkmark-circle" size={20} color="#22c55e" style={{ marginTop: 2 }} />
                      <Text className="ml-2 flex-1 text-base text-gray-700">{benefit}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Warnings */}
              {selectedProduct.analysis && selectedProduct.analysis.warnings.length > 0 && (
                <View className="px-4 py-4 border-b border-gray-200">
                  <Text className="font-bold text-lg mb-3 text-gray-900">Предупреждения</Text>
                  {selectedProduct.analysis.warnings.map((warning, idx) => (
                    <View key={idx} className="flex-row items-start mb-2">
                      <Ionicons name="warning" size={20} color="#ef4444" style={{ marginTop: 2 }} />
                      <Text className="ml-2 flex-1 text-base text-gray-700">{warning}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Dosage */}
              {selectedProduct.analysis && (
                <View className="px-4 py-4 border-b border-gray-200">
                  <Text className="font-bold text-lg mb-2 text-gray-900">Дозировка</Text>
                  <Text className="text-base text-gray-700">{selectedProduct.analysis.dosage}</Text>
                </View>
              )}

              {/* Action buttons */}
              <View className="px-4 py-6 space-y-3">
                <Pressable
                  className="bg-red-500 py-4 rounded-xl flex-row items-center justify-center mb-3"
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    addFavorite({
                      id: selectedProduct.id,
                      name: selectedProduct.name,
                      addedAt: Date.now(),
                      analysis: selectedProduct.analysis
                        ? {
                            overall_score: selectedProduct.score,
                            summary: selectedProduct.analysis.summary,
                          }
                        : undefined,
                    });
                    showToastMessage("Добавено в любими!");
                  }}
                >
                  <Ionicons name="heart" size={22} color="white" />
                  <Text className="text-white font-bold text-lg ml-2">Добави в любими</Text>
                </Pressable>

                <Pressable
                  className="bg-orange-500 py-4 rounded-xl flex-row items-center justify-center mb-3"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setShowStackModal(true);
                  }}
                >
                  <Ionicons name="albums" size={22} color="white" />
                  <Text className="text-white font-bold text-lg ml-2">Добави към Stack</Text>
                </Pressable>

                <Pressable
                  className="bg-blue-500 py-4 rounded-xl flex-row items-center justify-center mb-3"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setShowShareModal(true);
                  }}
                >
                  <Ionicons name="person-add" size={22} color="white" />
                  <Text className="text-white font-bold text-lg ml-2">Сподели с приятел</Text>
                </Pressable>

                <Pressable 
                  className="bg-amber-500 py-4 rounded-xl flex-row items-center justify-center"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    setShowReviewModal(true);
                  }}
                >
                  <Ionicons name="star" size={22} color="white" />
                  <Text className="text-white font-bold text-lg ml-2">Напиши ревю</Text>
                </Pressable>
              </View>
            </ScrollView>
            
            <SafeAreaView edges={["top", "bottom"]} />
          </View>
        )}
      </Modal>

      {/* Share with Friend Modal */}
      <Modal
        visible={showShareModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowShareModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <SafeAreaView edges={["top"]} className="bg-white rounded-t-3xl" style={{ maxHeight: "80%" }}>
            <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Сподели с приятел</Text>
              <Pressable onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowShareModal(false);
              }} className="p-2">
                <Ionicons name="close" size={24} color="#000" />
              </Pressable>
            </View>
          </SafeAreaView>
          
          <View className="bg-white" style={{ maxHeight: "80%" }}>
            <ScrollView className="px-4 py-3">
              {friends.length === 0 ? (
                <View className="py-12 items-center">
                  <Ionicons name="people-outline" size={48} color="#999" />
                  <Text className="text-gray-500 mt-3">Все още нямате приятели</Text>
                </View>
              ) : (
                friends.map((friend) => (
                  <Pressable
                    key={friend.id}
                    className="flex-row items-center py-3 border-b border-gray-100"
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      if (selectedProduct) {
                        // Send message with product info
                        addMessage({
                          id: Date.now().toString(),
                          fromUserId: user.id,
                          fromUserName: user.name,
                          toUserId: friend.userId,
                          content: `Препоръчвам ти ${selectedProduct.name} от ${selectedProduct.brand}. Оценка: ${selectedProduct.score}/100`,
                          timestamp: Date.now(),
                          read: false,
                          type: "supplement_share",
                          attachedData: selectedProduct,
                        });
                        setShowShareModal(false);
                        showToastMessage(`Споделено с ${friend.name}!`);
                      }
                    }}
                  >
                    <View className="w-12 h-12 bg-gray-300 rounded-full" />
                    <View className="flex-1 ml-3">
                      <Text className="font-semibold text-gray-900">{friend.name}</Text>
                      <Text className="text-sm text-gray-500">ID: {friend.userId}</Text>
                    </View>
                    <Ionicons name="send" size={20} color="#3b82f6" />
                  </Pressable>
                ))
              )}
            </ScrollView>
            
            <SafeAreaView edges={["top", "bottom"]} />
          </View>
        </View>
      </Modal>

      {/* Add to Stack Modal */}
      <Modal
        visible={showStackModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStackModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <SafeAreaView edges={["top"]} className="bg-white rounded-t-3xl" style={{ maxHeight: "80%" }}>
            <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Избери Stack</Text>
              <Pressable onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowStackModal(false);
              }} className="p-2">
                <Ionicons name="close" size={24} color="#000" />
              </Pressable>
            </View>
          </SafeAreaView>
          
          <View className="bg-white" style={{ maxHeight: "80%" }}>
            <ScrollView className="px-4 py-3">
              {stacks.length === 0 ? (
                <View className="py-12 items-center">
                  <Ionicons name="albums-outline" size={48} color="#999" />
                  <Text className="text-gray-500 mt-3">Все още нямате stacks</Text>
                  <Text className="text-gray-400 text-sm mt-1">Създайте първия си stack</Text>
                </View>
              ) : (
                stacks.map((stack) => (
                  <Pressable
                    key={stack.id}
                    className="py-3 border-b border-gray-100"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      if (selectedProduct) {
                        addSupplementToStack(stack.id, selectedProduct.name);
                        setShowStackModal(false);
                        showToastMessage(`"${selectedProduct.name}" добавен към "${stack.name}"!`);
                      }
                    }}
                  >
                    <Text className="font-semibold text-base text-gray-900">{stack.name}</Text>
                    <Text className="text-sm text-gray-500 mt-1">
                      {stack.supplements.length} добавки
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
            
            <SafeAreaView edges={["top", "bottom"]} />
          </View>
        </View>
      </Modal>

      {/* Write Review Modal */}
      <Modal
        visible={showReviewModal}
        animationType="slide"
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View className="flex-1 bg-white">
          <SafeAreaView edges={["top"]} className="bg-white">
            <View className="px-4 py-3 border-b border-gray-200 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Напиши ревю</Text>
              <Pressable onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowReviewModal(false);
              }} className="p-2">
                <Ionicons name="close" size={24} color="#000" />
              </Pressable>
            </View>
          </SafeAreaView>

          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <ScrollView className="px-4 py-4" keyboardShouldPersistTaps="handled">
              {selectedProduct && (
                <>
                  <Text className="font-semibold text-base mb-2">{selectedProduct.name}</Text>
                  <Text className="text-sm text-gray-600 mb-4">{selectedProduct.brand}</Text>

                  {/* Star rating */}
                  <Text className="font-semibold mb-2 text-gray-900">Оценка:</Text>
                  <View className="flex-row mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Pressable key={star} onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setReviewRating(star);
                      }} className="mr-2">
                        <Ionicons
                          name={star <= reviewRating ? "star" : "star-outline"}
                          size={32}
                          color="#f59e0b"
                        />
                      </Pressable>
                    ))}
                  </View>

                  {/* Review text */}
                  <Text className="font-semibold mb-2 text-gray-900">Вашето мнение:</Text>
                  <TextInput
                    value={reviewText}
                    onChangeText={setReviewText}
                    placeholder="Споделете вашия опит с този продукт..."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={6}
                    className="border border-gray-300 rounded-lg p-3 mb-4"
                    style={{ height: 120, textAlignVertical: "top" }}
                  />

                  {/* Submit button */}
                  <Pressable
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      if (reviewText.trim() && selectedProduct) {
                        // Save review to appStore
                        addProductReview({
                          id: Date.now().toString(),
                          productId: selectedProduct.id,
                          productName: selectedProduct.name,
                          userId: user.id,
                          userName: user.name,
                          rating: reviewRating,
                          comment: reviewText.trim(),
                          timestamp: Date.now(),
                        });
                        
                        setShowReviewModal(false);
                        setReviewText("");
                        setReviewRating(5);
                        showToastMessage("Благодарим за вашето ревю! То е записано.");
                      }
                    }}
                    className="bg-amber-500 py-4 rounded-xl items-center"
                    disabled={!reviewText.trim()}
                    style={{ opacity: reviewText.trim() ? 1 : 0.5 }}
                  >
                    <Text className="text-white font-bold text-lg">Публикувай ревю</Text>
                  </Pressable>
                </>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
          
          <SafeAreaView edges={["top", "bottom"]} />
        </View>
      </Modal>

      {/* Toast Notification */}
      {showToast && (
        <View 
          className="absolute bottom-20 left-4 right-4 bg-green-500 rounded-lg p-4 flex-row items-center"
          style={{ elevation: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 }}
        >
          <Ionicons name="checkmark-circle" size={24} color="white" />
          <Text className="text-white font-semibold ml-3 flex-1">{toastMessage}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
