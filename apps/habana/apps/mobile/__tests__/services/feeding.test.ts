import { feedingService } from "@/services/feeding";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
import { offlineInsert, offlineDelete } from "@/lib/offlineAware";
jest.mock("@/lib/supabase");
jest.mock("@/lib/offlineAware", () => ({
  offlineInsert: jest.fn(),
  offlineDelete: jest.fn(),
}));

describe("feedingService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getByDateRange", () => {
    it("queries feeding_logs with date range", async () => {
      const mockData = [{ id: "f1", type: "breast" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await feedingService.getByDateRange("c1", "2025-06-01", "2025-06-02");

      expect(supabase.from).toHaveBeenCalledWith("feeding_logs");
      expect(chain.eq).toHaveBeenCalledWith("child_id", "c1");
      expect(chain.gte).toHaveBeenCalledWith("started_at", "2025-06-01");
      expect(chain.lte).toHaveBeenCalledWith("started_at", "2025-06-02");
      expect(chain.order).toHaveBeenCalledWith("started_at", { ascending: false });
      expect(result).toEqual(mockData);
    });

    it("throws on error", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: { message: "fail" } }));
      await expect(feedingService.getByDateRange("c1", "a", "b")).rejects.toEqual({ message: "fail" });
    });
  });

  describe("create", () => {
    it("calls offlineInsert and returns data on success", async () => {
      const input = { child_id: "c1", type: "breast", started_at: "2025-06-01T10:00:00Z" };
      const mockData = { id: "f2", ...input, created_at: "2025-06-01T10:00:00Z" };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: mockData, error: null, queued: false });

      const result = await feedingService.create(input as any);

      expect(offlineInsert).toHaveBeenCalledWith("feeding_logs", input);
      expect(result).toEqual(mockData);
    });

    it("returns temp data when queued offline", async () => {
      const input = { child_id: "c1", type: "bottle", started_at: "2025-06-01T12:00:00Z" };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: input, error: null, queued: true });

      const result = await feedingService.create(input as any);

      expect(result.id).toMatch(/^temp-/);
      expect(result.created_at).toBeDefined();
    });

    it("throws when offlineInsert returns error (not queued)", async () => {
      const input = { child_id: "c1", type: "breast", started_at: "2025-06-01T10:00:00Z" };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: null, error: { message: "validation" }, queued: false });
      await expect(feedingService.create(input as any)).rejects.toEqual({ message: "validation" });
    });
  });

  describe("remove", () => {
    it("calls offlineDelete", async () => {
      (offlineDelete as jest.Mock).mockResolvedValueOnce({ error: null, queued: false });
      await feedingService.remove("f1");
      expect(offlineDelete).toHaveBeenCalledWith("feeding_logs", { id: "f1" });
    });

    it("does not throw when queued offline", async () => {
      (offlineDelete as jest.Mock).mockResolvedValueOnce({ error: { message: "network" }, queued: true });
      await expect(feedingService.remove("f1")).resolves.toBeUndefined();
    });

    it("throws when not queued and has error", async () => {
      (offlineDelete as jest.Mock).mockResolvedValueOnce({ error: { message: "fail" }, queued: false });
      await expect(feedingService.remove("f1")).rejects.toEqual({ message: "fail" });
    });
  });
});
