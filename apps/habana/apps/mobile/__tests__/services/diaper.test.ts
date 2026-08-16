import { diaperService } from "@/services/diaper";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
import { offlineInsert, offlineDelete } from "@/lib/offlineAware";
jest.mock("@/lib/supabase");
jest.mock("@/lib/offlineAware", () => ({
  offlineInsert: jest.fn(),
  offlineDelete: jest.fn(),
}));

describe("diaperService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getByDateRange", () => {
    it("queries diaper_logs with date range on 'time' column", async () => {
      const mockData = [{ id: "d1", type: "wet" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await diaperService.getByDateRange("c1", "2025-06-01", "2025-06-02");

      expect(supabase.from).toHaveBeenCalledWith("diaper_logs");
      expect(chain.gte).toHaveBeenCalledWith("time", "2025-06-01");
      expect(chain.lte).toHaveBeenCalledWith("time", "2025-06-02");
      expect(chain.order).toHaveBeenCalledWith("time", { ascending: false });
      expect(result).toEqual(mockData);
    });
  });

  describe("create", () => {
    it("calls offlineInsert and returns data", async () => {
      const input = { child_id: "c1", type: "dirty", time: "2025-06-01T08:00:00Z" };
      const mockData = { id: "d2", ...input };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: mockData, error: null, queued: false });

      const result = await diaperService.create(input as any);

      expect(offlineInsert).toHaveBeenCalledWith("diaper_logs", input);
      expect(result).toEqual(mockData);
    });

    it("returns temp data when queued", async () => {
      const input = { child_id: "c1", type: "wet", time: "2025-06-01T09:00:00Z" };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: input, error: null, queued: true });

      const result = await diaperService.create(input as any);
      expect(result.id).toMatch(/^temp-/);
    });
  });

  describe("remove", () => {
    it("calls offlineDelete", async () => {
      (offlineDelete as jest.Mock).mockResolvedValueOnce({ error: null, queued: false });
      await diaperService.remove("d1");
      expect(offlineDelete).toHaveBeenCalledWith("diaper_logs", { id: "d1" });
    });

    it("does not throw when queued offline even with error", async () => {
      (offlineDelete as jest.Mock).mockResolvedValueOnce({ error: { message: "network" }, queued: true });
      await expect(diaperService.remove("d1")).resolves.toBeUndefined();
    });
  });
});
