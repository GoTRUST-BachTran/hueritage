import { View, Text, Dimensions } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { format } from "date-fns";
import { colors } from "@/lib/theme";
import type { GrowthRecord } from "@/lib/database.types";

type ChartMetric = "weight" | "height" | "head";

interface GrowthChartProps {
  records: GrowthRecord[];
  metric: ChartMetric;
  gender: "male" | "female";
}

// WHO P3/P50/P97 reference data (simplified — key months only)
const WHO_WEIGHT = {
  male: { 0: [2.5, 3.3, 4.3], 3: [4.5, 6.0, 7.9], 6: [5.9, 7.8, 9.7], 9: [6.7, 8.8, 10.9], 12: [7.3, 9.6, 11.8], 18: [8.2, 10.9, 13.5], 24: [9.2, 12.2, 15.1], 36: [10.8, 14.3, 17.8] } as Record<number, number[]>,
  female: { 0: [2.4, 3.2, 4.2], 3: [4.2, 5.6, 7.4], 6: [5.4, 7.1, 9.2], 9: [6.2, 8.0, 10.3], 12: [6.8, 8.7, 11.2], 18: [7.7, 10.2, 12.8], 24: [8.7, 11.5, 14.4], 36: [10.3, 13.7, 17.2] } as Record<number, number[]>,
};

const WHO_HEIGHT = {
  male: { 0: [46.1, 49.9, 53.7], 3: [57.3, 61.4, 65.5], 6: [63.3, 67.6, 72.0], 9: [67.5, 72.0, 76.5], 12: [71.0, 75.7, 80.5], 18: [76.9, 82.3, 87.7], 24: [81.7, 87.8, 93.9], 36: [88.7, 96.1, 103.5] } as Record<number, number[]>,
  female: { 0: [45.4, 49.1, 52.9], 3: [55.6, 59.8, 64.0], 6: [61.2, 65.7, 70.3], 9: [65.3, 70.1, 75.0], 12: [68.9, 74.0, 79.2], 18: [74.0, 80.7, 87.4], 24: [80.0, 86.4, 92.9], 36: [87.4, 95.1, 102.7] } as Record<number, number[]>,
};

function getWHOData(metric: ChartMetric, gender: "male" | "female") {
  if (metric === "weight") return WHO_WEIGHT[gender];
  if (metric === "height") return WHO_HEIGHT[gender];
  return null; // No WHO data for head circumference
}

const metricConfig: Record<ChartMetric, { label: string; unit: string; color: string; getValue: (r: GrowthRecord) => number | null }> = {
  weight: { label: "Cân nặng", unit: "kg", color: colors.peach.DEFAULT, getValue: (r) => r.weight_g ? r.weight_g / 1000 : null },
  height: { label: "Chiều cao", unit: "cm", color: colors.sky.DEFAULT, getValue: (r) => r.height_cm ?? null },
  head: { label: "Vòng đầu", unit: "cm", color: colors.lilac.DEFAULT, getValue: (r) => r.head_circ_cm ?? null },
};

const screenWidth = Dimensions.get("window").width;

export function GrowthChart({ records, metric, gender }: GrowthChartProps) {
  const config = metricConfig[metric];
  const whoData = getWHOData(metric, gender);

  // Build baby's data points
  const dataPoints = records
    .filter((r) => config.getValue(r) !== null)
    .map((r) => ({
      value: config.getValue(r)!,
      label: format(new Date(r.date), "dd/MM"),
      dataPointText: `${config.getValue(r)!.toFixed(1)}`,
    }));

  if (dataPoints.length === 0) {
    return (
      <View className="items-center py-8">
        <Text className="font-body text-caption text-text-secondary">
          Chưa có dữ liệu {config.label.toLowerCase()} để hiển thị biểu đồ
        </Text>
      </View>
    );
  }

  // Build WHO reference lines (P3, P50, P97)
  const whoMonths = whoData ? Object.keys(whoData).map(Number).sort((a, b) => a - b) : [];
  const whoP3 = whoMonths.map((m) => ({ value: whoData![m][0], label: `${m}t` }));
  const whoP50 = whoMonths.map((m) => ({ value: whoData![m][1], label: `${m}t` }));
  const whoP97 = whoMonths.map((m) => ({ value: whoData![m][2], label: `${m}t` }));

  return (
    <View>
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-body-medium text-body text-text">
          {config.label} ({config.unit})
        </Text>
        {whoData && (
          <View className="flex-row items-center gap-3">
            <View className="flex-row items-center gap-1">
              <View className="w-3 h-0.5 bg-sage-dark opacity-30" />
              <Text className="font-body text-caption text-text-secondary">P3</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-3 h-0.5 bg-sage-dark opacity-60" />
              <Text className="font-body text-caption text-text-secondary">P50</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-3 h-0.5 bg-sage-dark opacity-30" />
              <Text className="font-body text-caption text-text-secondary">P97</Text>
            </View>
          </View>
        )}
      </View>

      <LineChart
        data={dataPoints}
        data2={whoData ? whoP50 : undefined}
        data3={whoData ? whoP3 : undefined}
        width={screenWidth - 80}
        height={180}
        spacing={(screenWidth - 100) / Math.max(dataPoints.length - 1, 1)}
        color={config.color}
        color2={whoData ? colors.sage.dark : undefined}
        color3={whoData ? colors.sage.dark : undefined}
        thickness={2.5}
        thickness2={1}
        thickness3={1}
        strokeDashArray2={[4, 4]}
        strokeDashArray3={[4, 4]}
        dataPointsColor={config.color}
        dataPointsRadius={4}
        hideDataPoints2
        hideDataPoints3
        xAxisLabelTextStyle={{ fontSize: 10, color: colors.text.secondary, fontFamily: "Inter_400Regular" }}
        yAxisTextStyle={{ fontSize: 10, color: colors.text.secondary }}
        yAxisColor={colors.border.DEFAULT}
        xAxisColor={colors.border.DEFAULT}
        rulesColor={colors.border.DEFAULT}
        rulesType="dashed"
        curved
        isAnimated
        animationDuration={600}
        noOfSections={4}
        showVerticalLines={false}
        textShiftY={-8}
        textShiftX={-5}
        textFontSize={9}
        textColor={colors.text.secondary}
      />
    </View>
  );
}
