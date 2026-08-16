import React from "react";
import { View, Text, Pressable } from "react-native";
import { AlertTriangle, RefreshCw } from "lucide-react-native";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View className="flex-1 bg-background items-center justify-center px-8">
          <AlertTriangle size={48} color="#D4564A" />
          <Text className="font-heading text-h2 text-text mt-4 text-center">
            Đã xảy ra lỗi
          </Text>
          <Text className="font-body text-body text-text-secondary mt-2 text-center">
            Ứng dụng gặp sự cố. Hãy thử lại hoặc khởi động lại app.
          </Text>
          {__DEV__ && this.state.error && (
            <View className="mt-3 bg-coral-light rounded-lg p-3 w-full">
              <Text className="font-mono text-small text-coral-dark" numberOfLines={4}>
                {this.state.error.message}
              </Text>
            </View>
          )}
          <Pressable
            onPress={this.handleReset}
            className="flex-row items-center bg-primary rounded-xl px-6 py-3 mt-6"
          >
            <RefreshCw size={18} color="#FFFFFF" />
            <Text className="font-body-medium text-button text-text-inverse ml-2">
              Thử lại
            </Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
