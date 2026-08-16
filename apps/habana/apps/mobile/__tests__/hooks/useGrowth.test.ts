import { renderHook, waitFor } from "@testing-library/react-native";
import { getWHOPercentile, useGrowth } from "@/hooks/useGrowth";
import { growthService } from "@/services/growth";
import { createWrapper } from "../helpers/wrapper";

jest.mock("@/lib/supabase");
jest.mock("@/services/growth");
jest.mock("@/stores/auth", () => ({
  useAuthStore: (selector: any) => selector({ session: { user: { id: "test-user" } } }),
}));

describe("getWHOPercentile", () => {
  it("returns low zone for underweight boy", () => {
    const result = getWHOPercentile(6, 4000, "male"); // 4kg at 6 months, P3 = 5.9kg
    expect(result.zone).toBe("low");
    expect(result.percentile).toBe("<3");
  });

  it("returns normal zone for average boy", () => {
    const result = getWHOPercentile(6, 7800, "male"); // 7.8kg at 6 months = P50
    expect(result.zone).toBe("normal");
    expect(result.percentile).toBe("3-50");
  });

  it("returns normal zone for above-average girl", () => {
    const result = getWHOPercentile(12, 9000, "female"); // 9kg at 12 months, P50=8.7 P97=11.2
    expect(result.zone).toBe("normal");
    expect(result.percentile).toBe("50-97");
  });

  it("returns high zone for very heavy baby", () => {
    const result = getWHOPercentile(0, 5000, "male"); // 5kg at birth, P97=4.3
    expect(result.zone).toBe("high");
    expect(result.percentile).toBe(">97");
  });

  it("uses closest month when exact month not in table", () => {
    // Month 15 not in table — closest is 12
    const result = getWHOPercentile(15, 9600, "male"); // P50 for 12m = 9.6
    expect(result.zone).toBe("normal");
  });
});

describe("useGrowth", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns records from growthService", async () => {
    const mockRecords = [
      { id: "g1", child_id: "c1", date: "2025-01-01", weight_g: 3300 },
      { id: "g2", child_id: "c1", date: "2025-02-01", weight_g: 4500 },
    ];
    (growthService.getAll as jest.Mock).mockResolvedValueOnce(mockRecords);

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useGrowth("c1"), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.records).toEqual(mockRecords);
    expect(result.current.latest).toEqual(mockRecords[1]);
  });

  it("returns empty when childId is null", () => {
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useGrowth(null), { wrapper });

    expect(result.current.records).toEqual([]);
    expect(result.current.latest).toBeNull();
  });
});
