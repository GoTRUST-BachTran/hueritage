import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { EmptyState } from "@/components/shared/EmptyState";

jest.mock("@/lib/supabase");
jest.mock("@/constants/tokens", () => ({
  springs: { default: { damping: 20, stiffness: 200 }, bouncy: { damping: 10, stiffness: 150 } },
}));

const MockIcon = (props: any) => null;

describe("EmptyState", () => {
  it("renders title and description", () => {
    const { getByText } = render(
      <EmptyState
        icon={MockIcon as any}
        title="Chưa có dữ liệu"
        description="Hãy bắt đầu ghi nhận cho bé"
      />
    );
    expect(getByText("Chưa có dữ liệu")).toBeTruthy();
    expect(getByText("Hãy bắt đầu ghi nhận cho bé")).toBeTruthy();
  });

  it("renders action button when provided", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <EmptyState
        icon={MockIcon as any}
        title="Trống"
        description="Mô tả"
        action={{ label: "Thêm mới", onPress }}
      />
    );
    expect(getByText("Thêm mới")).toBeTruthy();
    fireEvent.press(getByText("Thêm mới"));
    expect(onPress).toHaveBeenCalled();
  });

  it("has accessibility label combining title and description", () => {
    const { getByLabelText } = render(
      <EmptyState
        icon={MockIcon as any}
        title="Trống"
        description="Chưa có gì"
      />
    );
    expect(getByLabelText("Trống. Chưa có gì")).toBeTruthy();
  });

  it("matches snapshot", () => {
    const tree = render(
      <EmptyState
        icon={MockIcon as any}
        title="Không có bản ghi"
        description="Bắt đầu theo dõi ngay"
      />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
