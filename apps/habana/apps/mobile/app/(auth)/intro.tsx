import { useRef, useState } from "react";
import {
  View,
  Text,
  Dimensions,
  FlatList,
  TouchableOpacity,
  type ViewToken,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Baby,
  Moon,
  UtensilsCrossed,
  Heart,
  Users,
  Sparkles,
} from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors } from "@/lib/theme";

const { width } = Dimensions.get("window");

interface Slide {
  id: string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
}

const slides: Slide[] = [
  {
    id: "1",
    icon: Baby,
    iconColor: colors.primary.dark,
    iconBg: "bg-primary-light",
    title: "Theo dõi phát triển",
    description:
      "Ghi lại hành trình lớn lên của bé từ 0-36 tháng — cân nặng, chiều cao, cột mốc phát triển",
  },
  {
    id: "2",
    icon: UtensilsCrossed,
    iconColor: colors.peach.dark,
    iconBg: "bg-peach-light",
    title: "Dinh dưỡng & Giấc ngủ",
    description:
      "Theo dõi bữa ăn, giấc ngủ, tã — xem tóm tắt hàng ngày và phát hiện nhịp sinh hoạt của bé",
  },
  {
    id: "3",
    icon: Sparkles,
    iconColor: colors.lilac.dark,
    iconBg: "bg-lilac-light",
    title: "Trợ lý AI thông minh",
    description:
      "Hỏi đáp mọi thắc mắc về chăm sóc bé, gợi ý thực đơn theo tháng tuổi và hoạt động phù hợp",
  },
  {
    id: "4",
    icon: Users,
    iconColor: colors.sky.dark,
    iconBg: "bg-sky-light",
    title: "Cả nhà cùng chăm",
    description:
      "Mời ông bà, bố mẹ vào gia đình — ai cũng có thể ghi nhật ký và theo dõi bé",
  },
];

export default function IntroScreen() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace("/(auth)/welcome");
    }
  };

  const handleSkip = () => {
    router.replace("/(auth)/welcome");
  };

  const renderSlide = ({ item }: { item: Slide }) => {
    const Icon = item.icon;
    return (
      <View style={{ width }} className="flex-1 items-center justify-center px-10">
        <View
          className={`h-40 w-40 items-center justify-center rounded-full ${item.iconBg}`}
        >
          <Icon size={72} color={item.iconColor} />
        </View>
        <Text className="mt-10 text-center font-heading text-h1 text-text">
          {item.title}
        </Text>
        <Text className="mt-4 text-center font-body text-body-lg text-text-secondary leading-relaxed">
          {item.description}
        </Text>
      </View>
    );
  };

  const isLast = currentIndex === slides.length - 1;

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Skip button */}
      <View className="flex-row justify-end px-6 pt-2">
        {!isLast && (
          <TouchableOpacity onPress={handleSkip} className="py-2 px-4">
            <Text className="font-body-semibold text-body text-text-light">
              Bỏ qua
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        className="flex-1"
      />

      {/* Pagination + Button */}
      <View className="items-center px-8 pb-8">
        {/* Dots */}
        <View className="flex-row gap-2 mb-8">
          {slides.map((_, index) => (
            <View
              key={index}
              className={`h-2 rounded-full ${
                index === currentIndex
                  ? "w-8 bg-primary"
                  : "w-2 bg-border-dark"
              }`}
            />
          ))}
        </View>

        {/* Action button */}
        <TouchableOpacity
          className="w-full items-center rounded-full bg-primary py-4"
          onPress={handleNext}
        >
          <Text className="text-lg font-bold text-white">
            {isLast ? "Bắt đầu" : "Tiếp tục"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
