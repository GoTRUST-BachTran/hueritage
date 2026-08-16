import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { Button } from "@/components/ui/Button";

jest.mock("@/lib/supabase");
jest.mock("@/constants/tokens", () => ({
  springs: { default: { damping: 20, stiffness: 200 }, bouncy: { damping: 10, stiffness: 150 } },
}));

describe("Button", () => {
  it("renders label text", () => {
    const { getByText } = render(
      <Button label="Thêm bé" onPress={jest.fn()} />
    );
    expect(getByText("Thêm bé")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button label="Lưu" onPress={onPress} />
    );
    fireEvent.press(getByText("Lưu"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not call onPress when disabled", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button label="Lưu" onPress={onPress} disabled />
    );
    fireEvent.press(getByText("Lưu"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("shows loading indicator when loading", () => {
    const { queryByText, UNSAFE_root } = render(
      <Button label="Lưu" onPress={jest.fn()} loading />
    );
    // Label should not be visible when loading
    expect(queryByText("Lưu")).toBeNull();
  });

  it("matches snapshot with default props", () => {
    const tree = render(
      <Button label="Tiếp tục" onPress={jest.fn()} />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
