import { useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ChevronLeft, Search, Clock, Flame, Lightbulb, ChefHat } from "lucide-react-native";
import { useChildren } from "@/hooks/useChildren";
import { useChildAge } from "@/hooks/useChildAge";
import { useRecipes } from "@/hooks/useRecipes";
import { ChildSwitcher } from "@/components/shared/ChildSwitcher";
import { Card, SectionHeader, EmptyState, SkeletonList } from "@/components/shared";
import { Badge } from "@/components/ui"
import { colors } from "@/lib/theme";
import type { Recipe, MealType, Difficulty } from "@/lib/database.types";

const mealFilters: { key: MealType | "all"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "breakfast", label: "Sáng" },
  { key: "lunch", label: "Trưa" },
  { key: "dinner", label: "Tối" },
  { key: "snack", label: "Ăn vặt" },
];

const difficultyConfig: Record<Difficulty, { label: string; color: "sage" | "peach" | "coral" }> = {
  easy: { label: "Dễ", color: "sage" },
  medium: { label: "Vừa", color: "peach" },
  hard: { label: "Khó", color: "coral" },
};

export default function RecipesScreen() {
  const router = useRouter();
  const { children, activeChild, activeChildId, setActiveChild } = useChildren();
  const age = useChildAge(
    activeChild?.date_of_birth ?? new Date().toISOString(),
    activeChild?.gestational_weeks
  );

  const [search, setSearch] = useState("");
  const [mealFilter, setMealFilter] = useState<MealType | "all">("all");

  const { recipes, isLoading } = useRecipes({
    ageMonths: age.months,
    mealType: mealFilter === "all" ? undefined : mealFilter,
    search: search || undefined,
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} className="mr-3">
          <ChevronLeft size={24} color={colors.text.DEFAULT} />
        </Pressable>
        <Text className="font-heading text-h2 text-text flex-1">Công thức nấu ăn</Text>
      </View>

      <View className="px-5">
        <ChildSwitcher
          children={children}
          activeChildId={activeChildId}
          onSwitch={setActiveChild}
        />
      </View>

      {/* Search */}
      <View className="px-5 mt-2">
        <View className="flex-row items-center bg-surface rounded-xl px-3 py-2">
          <Search size={18} color="#B8AFA6" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Tìm công thức..."
            placeholderTextColor="#B8AFA6"
            className="flex-1 font-body text-body text-text ml-2"
          />
        </View>
      </View>

      {/* Meal filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-5 py-3"
        className="max-h-12"
      >
        {mealFilters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setMealFilter(f.key)}
            className={`px-4 h-9 rounded-full justify-center ${
              mealFilter === f.key
                ? "bg-primary-100 border border-primary"
                : "bg-surface border border-border"
            }`}
          >
            <Text
              className={`font-body-medium text-button-sm ${
                mealFilter === f.key ? "text-primary-dark" : "text-text-secondary"
              }`}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <SkeletonList count={4} showStats={false} />
        ) : recipes.length === 0 ? (
          <EmptyState
            icon={ChefHat}
            title="Chưa có công thức"
            description={`Công thức cho bé ${age.months} tháng sẽ được cập nhật từ seed data`}
          />
        ) : (
          <>
            <SectionHeader title={`${recipes.length} công thức cho bé ${age.months} tháng`} />
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card padding="md" className="mb-3" onPress={() => setExpanded(!expanded)}>
      <View className="flex-row items-start">
        <View className="flex-1">
          <Text className="font-body-medium text-body text-text">{recipe.title}</Text>
          {recipe.description && (
            <Text className="font-body text-caption text-text-secondary mt-1" numberOfLines={expanded ? undefined : 2}>
              {recipe.description}
            </Text>
          )}
          <View className="flex-row flex-wrap gap-1.5 mt-2">
            {recipe.difficulty && (
              <Badge
                label={difficultyConfig[recipe.difficulty].label}
                variant={difficultyConfig[recipe.difficulty].color}
                size="sm"
              />
            )}
            {recipe.cook_time_min && (
              <Badge label={`${recipe.cook_time_min}p`} variant="sky" size="sm" icon="⏱️" />
            )}
            {recipe.meal_type && (
              <Badge label={recipe.meal_type === "breakfast" ? "Sáng" : recipe.meal_type === "lunch" ? "Trưa" : recipe.meal_type === "dinner" ? "Tối" : "Ăn vặt"} variant="peach" size="sm" />
            )}
            {recipe.calories && (
              <Badge label={`${recipe.calories} kcal`} variant="mint" size="sm" />
            )}
          </View>
        </View>
      </View>

      {/* Expanded: ingredients + steps */}
      {expanded && (
        <View className="mt-3 pt-3 border-t border-border">
          {recipe.recipe_ingredients && recipe.recipe_ingredients.length > 0 && (
            <View className="mb-3">
              <Text className="font-body-medium text-caption text-text mb-1">Nguyên liệu:</Text>
              {recipe.recipe_ingredients.map((ing) => (
                <Text key={ing.id} className="font-body text-small text-text-secondary">
                  • {ing.name}{ing.amount ? ` — ${ing.amount}` : ""}
                </Text>
              ))}
            </View>
          )}
          {recipe.recipe_steps && recipe.recipe_steps.length > 0 && (
            <View>
              <Text className="font-body-medium text-caption text-text mb-1">Cách làm:</Text>
              {recipe.recipe_steps
                .sort((a, b) => a.step_number - b.step_number)
                .map((step) => (
                  <Text key={step.id} className="font-body text-small text-text-secondary mb-1">
                    {step.step_number}. {step.instruction}
                  </Text>
                ))}
            </View>
          )}
          {recipe.tips && (
            <View className="mt-2 bg-primary-50 rounded-lg p-2">
              <View className="flex-row items-center gap-1">
                <Lightbulb size={14} color="#D4922B" />
                <Text className="font-body text-small text-primary-dark flex-1">{recipe.tips}</Text>
              </View>
            </View>
          )}
        </View>
      )}
    </Card>
  );
}
