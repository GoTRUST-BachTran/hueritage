import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { StatCard } from "@/components/shared/StatCard";

jest.mock("@/lib/supabase");

// Mock a Lucide icon component
const MockIcon = (props: any) => null;

describe("StatCard", () => {
  it("renders value and label", () => {
    const { getByText } = render(
      <StatCard icon={MockIcon as any} value="12" label="Bú mẹ" color="sky" />
    );
    expect(getByText("12")).toBeTruthy();
    expect(getByText("Bú mẹ")).toBeTruthy();
  });

  it("has correct accessibility label", () => {
    const { getByLabelText } = render(
      <StatCard icon={MockIcon as any} value="8" label="Giấc ngủ" color="mint" />
    );
    expect(getByLabelText("Giấc ngủ: 8")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    const { getByLabelText } = render(
      <StatCard icon={MockIcon as any} value="5" label="Tã" color="peach" onPress={onPress} />
    );
    fireEvent.press(getByLabelText("Tã: 5"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("matches snapshot", () => {
    const tree = render(
      <StatCard icon={MockIcon as any} value="3.5kg" label="Cân nặng" color="sage" />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
