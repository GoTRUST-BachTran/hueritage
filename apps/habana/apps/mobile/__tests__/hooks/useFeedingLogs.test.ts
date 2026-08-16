import { renderHook, waitFor } from "@testing-library/react-native";
import { useFeedingLogs } from "@/hooks/useFeedingLogs";
import { feedingService } from "@/services/feeding";
import { createWrapper } from "../helpers/wrapper";

jest.mock("@/lib/supabase");
jest.mock("@/services/feeding");
jest.mock("@/stores/auth", () => ({
  useAuthStore: (selector: any) => selector({ session: { user: { id: "test-user" } } }),
}));

describe("useFeedingLogs", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns today logs and computes stats", async () => {
    const todayLogs = [
      { id: "f1", type: "breast", duration_min: 15, amount_ml: null },
      { id: "f2", type: "breast", duration_min: 20, amount_ml: null },
      { id: "f3", type: "bottle", duration_min: null, amount_ml: 120 },
    ];
    // feedingService.getByDateRange is called twice (today + week)
    (feedingService.getByDateRange as jest.Mock)
      .mockResolvedValueOnce(todayLogs)    // today query
      .mockResolvedValueOnce(todayLogs);   // week query (same for simplicity)

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFeedingLogs("c1"), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.todayLogs).toHaveLength(3);
    expect(result.current.stats.todayTotal).toBe(3);
    expect(result.current.stats.breastCount).toBe(2);
    expect(result.current.stats.bottleCount).toBe(1);
    expect(result.current.stats.totalBreastMin).toBe(35);
    expect(result.current.stats.totalMl).toBe(120);
  });

  it("returns empty when childId is null", () => {
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFeedingLogs(null), { wrapper });

    expect(result.current.todayLogs).toEqual([]);
    expect(result.current.stats.todayTotal).toBe(0);
  });
});
