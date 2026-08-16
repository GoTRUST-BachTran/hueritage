import React from "react";
import { render } from "@testing-library/react-native";
import { SkeletonList } from "@/components/shared/SkeletonList";

jest.mock("@/lib/supabase");

describe("SkeletonList", () => {
  it("renders default 4 skeleton rows with stats", () => {
    const tree = render(<SkeletonList />);
    expect(tree.toJSON()).toMatchSnapshot();
  });

  it("renders custom count without stats", () => {
    const tree = render(<SkeletonList count={2} showStats={false} />);
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
