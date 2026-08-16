import { renderHook, waitFor } from "@testing-library/react-native";
import { useVaccination } from "@/hooks/useVaccination";
import { vaccinationService } from "@/services/vaccination";
import { createWrapper } from "../helpers/wrapper";

jest.mock("@/lib/supabase");
jest.mock("@/services/vaccination");

describe("useVaccination", () => {
  beforeEach(() => jest.clearAllMocks());

  const mockSchedule = [
    { id: "v1", name: "BCG", scheduled_month: 0, dose_number: 1, record: { status: "done", actual_date: "2025-01-01" } },
    { id: "v2", name: "Viêm gan B", scheduled_month: 0, dose_number: 1, record: undefined },
    { id: "v3", name: "DPT", scheduled_month: 2, dose_number: 1, record: { status: "skipped" } },
    { id: "v4", name: "Polio", scheduled_month: 2, dose_number: 1, record: undefined },
  ];

  it("returns vaccine items with stats", async () => {
    (vaccinationService.getSchedule as jest.Mock).mockResolvedValueOnce(mockSchedule);

    const { wrapper } = createWrapper();
    const { result } = renderHook(
      () => useVaccination("c1", "2025-01-01"),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.items).toHaveLength(4);
    expect(result.current.doneCount).toBe(1);
    expect(result.current.totalCount).toBe(4);
  });

  it("groups vaccines by month", async () => {
    (vaccinationService.getSchedule as jest.Mock).mockResolvedValueOnce(mockSchedule);

    const { wrapper } = createWrapper();
    const { result } = renderHook(
      () => useVaccination("c1", "2025-01-01"),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const grouped = result.current.byMonth();
    expect(grouped[0]).toHaveLength(2); // BCG + Viêm gan B
    expect(grouped[2]).toHaveLength(2); // DPT + Polio
  });

  it("calculates scheduled date from birth date", async () => {
    (vaccinationService.getSchedule as jest.Mock).mockResolvedValueOnce([]);

    const { wrapper } = createWrapper();
    const { result } = renderHook(
      () => useVaccination("c1", "2025-06-15"),
      { wrapper }
    );

    const scheduled = result.current.getScheduledDate(2);
    expect(scheduled).toBe("2025-08-15"); // 2 months after birth
  });

  it("returns empty when childId is null", () => {
    const { wrapper } = createWrapper();
    const { result } = renderHook(
      () => useVaccination(null, null),
      { wrapper }
    );

    expect(result.current.items).toEqual([]);
    expect(result.current.totalCount).toBe(0);
  });
});
