import React from "react";
import { render } from "@testing-library/react-native";
import { OfflineBanner } from "@/components/shared/OfflineBanner";

jest.mock("@/lib/supabase");

let mockIsOnline = true;
let mockQueueLength = 0;

jest.mock("@/hooks/useNetworkStatus", () => ({
  useNetworkStatus: () => ({ isOnline: mockIsOnline }),
}));

jest.mock("@/stores/offlineQueue", () => ({
  useOfflineQueue: (selector: any) => selector({ queue: Array(mockQueueLength).fill({}) }),
}));

describe("OfflineBanner", () => {
  beforeEach(() => {
    mockIsOnline = true;
    mockQueueLength = 0;
  });

  it("renders nothing when online and no pending", () => {
    const { toJSON } = render(<OfflineBanner />);
    expect(toJSON()).toBeNull();
  });

  it("shows offline message when not connected", () => {
    mockIsOnline = false;
    const { getByText } = render(<OfflineBanner />);
    expect(getByText(/Không có kết nối mạng/)).toBeTruthy();
  });

  it("shows sync message when online with pending items", () => {
    mockIsOnline = true;
    mockQueueLength = 3;
    const { getByText } = render(<OfflineBanner />);
    expect(getByText(/Đang đồng bộ 3 thay đổi/)).toBeTruthy();
  });
});
