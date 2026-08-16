import { useState } from "react";
import { View, Text, TextInput, type TextInputProps } from "react-native";

interface InputProps extends Omit<TextInputProps, "value" | "onChangeText"> {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  error?: string;
  helper?: string;
}

export function Input({
  label,
  value,
  onChangeText,
  prefix,
  suffix,
  error,
  helper,
  placeholder,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);

  const borderClass = error
    ? "border-coral"
    : focused
      ? "border-primary border-2"
      : "border-border border-[1.5px]";

  return (
    <View className="w-full">
      {label && (
        <Text className="mb-2 font-body-medium text-caption text-text-secondary">
          {label}
        </Text>
      )}
      <View
        className={`flex-row items-center bg-surface rounded-lg h-13 px-4 ${borderClass}`}
      >
        {prefix && <View className="mr-2">{prefix}</View>}
        <TextInput
          className="flex-1 font-body text-body text-text"
          placeholderTextColor="#B8AFA6"
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          {...rest}
        />
        {suffix && <View className="ml-2">{suffix}</View>}
      </View>
      {error && (
        <Text className="mt-1 font-body text-caption text-coral">{error}</Text>
      )}
      {helper && !error && (
        <Text className="mt-1 font-body text-caption text-text-secondary">
          {helper}
        </Text>
      )}
    </View>
  );
}
