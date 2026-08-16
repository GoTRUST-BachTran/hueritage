import { View } from "react-native";
import { Skeleton } from "@/components/ui/Skeleton";

interface SkeletonListProps {
  /** Number of skeleton rows to render */
  count?: number;
  /** Show stat cards row at top */
  showStats?: boolean;
}

/** Skeleton placeholder for list screens (feeding, sleep, diaper, etc.) */
export function SkeletonList({ count = 4, showStats = true }: SkeletonListProps) {
  return (
    <View className="gap-3">
      {showStats && <SkeletonStats />}
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </View>
  );
}

/** Skeleton for horizontal stat cards row */
function SkeletonStats() {
  return (
    <View className="flex-row gap-3 mb-2">
      {[0, 1, 2, 3].map((i) => (
        <View key={i} className="w-20 h-22 rounded-xl items-center justify-center bg-surface-alt/40 gap-1.5">
          <Skeleton width={24} height={24} radius={12} />
          <Skeleton width={36} height={14} radius={6} />
          <Skeleton width={28} height={10} radius={4} />
        </View>
      ))}
    </View>
  );
}

/** Skeleton for a single list row (card with icon + 2 lines) */
function SkeletonRow() {
  return (
    <View className="bg-surface rounded-xl p-4 flex-row items-center gap-3">
      <Skeleton width={40} height={40} radius={20} />
      <View className="flex-1 gap-1.5">
        <Skeleton width="full" height={14} radius={6} />
        <Skeleton width={120} height={10} radius={4} />
      </View>
    </View>
  );
}
