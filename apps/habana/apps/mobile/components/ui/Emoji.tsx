import { Platform, Text, type TextStyle } from "react-native";

/**
 * Emoji component — renders emoji with explicit System font override.
 *
 * NativeWind v4 base layer injects custom fontFamily (Inter/Nunito) into ALL
 * <Text> elements. These fonts lack emoji glyphs → renders "?" on iOS.
 * Fix: explicitly set fontFamily to System/undefined so the OS emoji font is used.
 */
export function Emoji({
  children,
  size = 24,
  style,
}: {
  children: React.ReactNode;
  size?: number;
  style?: TextStyle;
}) {
  return (
    <Text
      style={[
        {
          fontSize: size,
          lineHeight: size * 1.3,
          fontFamily: Platform.OS === "ios" ? "System" : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
