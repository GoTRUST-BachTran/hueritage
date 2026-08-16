import { View } from "react-native";

interface DividerProps {
  inset?: boolean;
}

export function Divider({ inset = false }: DividerProps) {
  return (
    <View
      className={`h-px bg-border ${inset ? "mx-4" : ""}`}
    />
  );
}
