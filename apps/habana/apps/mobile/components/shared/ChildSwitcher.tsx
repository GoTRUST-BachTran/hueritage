import { ScrollView, Pressable, Text, View } from "react-native";
import { Avatar } from "@/components/ui";
import type { Child } from "@/lib/database.types";

interface ChildSwitcherProps {
  children: Child[];
  activeChildId: string | null;
  onSwitch: (childId: string) => void;
}

export function ChildSwitcher({ children, activeChildId, onSwitch }: ChildSwitcherProps) {
  if (children.length <= 1) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-3 px-1 py-2"
    >
      {children.map((child) => {
        const isActive = child.id === activeChildId;
        return (
          <Pressable
            key={child.id}
            onPress={() => onSwitch(child.id)}
            className="items-center"
            accessibilityRole="button"
            accessibilityLabel={`Chọn bé ${child.name}`}
            accessibilityState={{ selected: isActive }}
          >
            <Avatar
              uri={child.avatar_url}
              name={child.name}
              size="md"
              borderColor={isActive ? "#F5B843" : undefined}
            />
            <Text
              className={`mt-1 text-center font-body text-caption ${
                isActive ? "font-body-semibold text-text" : "text-text-secondary"
              }`}
            >
              {child.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
