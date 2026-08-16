import { vaccinationService } from "@/services/vaccination";
import { supabase, getMockChain, resetMockChain, createMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("vaccinationService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getSchedule", () => {
    it("fetches vaccines + records and merges them", async () => {
      const vaccines = [
        { id: "v1", name: "BCG", scheduled_month: 0, dose_number: 1 },
        { id: "v2", name: "Viêm gan B", scheduled_month: 0, dose_number: 1 },
      ];
      const records = [{ id: "r1", vaccine_id: "v1", child_id: "c1", status: "done" }];

      // getSchedule calls Promise.all with 2 supabase.from() calls
      // Each call gets the same chain, so we need to sequence then calls
      let callCount = 0;
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => {
        callCount++;
        if (callCount === 1) return r({ data: vaccines, error: null });
        return r({ data: records, error: null });
      });

      const result = await vaccinationService.getSchedule("c1");

      expect(result).toHaveLength(2);
      expect(result[0].record).toEqual(records[0]);
      expect(result[1].record).toBeUndefined();
    });

    it("throws when vaccines query fails", async () => {
      let callCount = 0;
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => {
        callCount++;
        if (callCount === 1) return r({ data: null, error: { message: "fail" } });
        return r({ data: [], error: null });
      });

      await expect(vaccinationService.getSchedule("c1")).rejects.toEqual({ message: "fail" });
    });
  });

  describe("updateRecord", () => {
    it("upserts vaccination record", async () => {
      const mockData = { id: "r2", child_id: "c1", vaccine_id: "v1", status: "done" };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await vaccinationService.updateRecord("c1", "v1", { status: "done" as any });

      expect(chain.upsert).toHaveBeenCalledWith(
        { child_id: "c1", vaccine_id: "v1", status: "done" },
        { onConflict: "child_id,vaccine_id" }
      );
      expect(result).toEqual(mockData);
    });
  });
});
