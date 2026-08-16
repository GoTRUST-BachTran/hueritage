import { sleepService } from "@/services/sleep";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
import { offlineInsert } from "@/lib/offlineAware";
jest.mock("@/lib/supabase");
jest.mock("@/lib/offlineAware", () => ({ offlineInsert: jest.fn() }));

describe("sleepService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getByDateRange", () => {
    it("queries sleep_logs with date range", async () => {
      const mockData = [{ id: "s1", quality: "good" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await sleepService.getByDateRange("c1", "2025-06-01", "2025-06-02");

      expect(supabase.from).toHaveBeenCalledWith("sleep_logs");
      expect(chain.eq).toHaveBeenCalledWith("child_id", "c1");
      expect(chain.gte).toHaveBeenCalledWith("started_at", "2025-06-01");
      expect(chain.lte).toHaveBeenCalledWith("started_at", "2025-06-02");
      expect(result).toEqual(mockData);
    });
  });

  describe("create", () => {
    it("calls offlineInsert and returns data", async () => {
      const input = { child_id: "c1", started_at: "2025-06-01T20:00:00Z" };
      const mockData = { id: "s2", ...input };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: mockData, error: null, queued: false });

      const result = await sleepService.create(input as any);

      expect(offlineInsert).toHaveBeenCalledWith("sleep_logs", input);
      expect(result).toEqual(mockData);
    });

    it("returns temp data when queued offline", async () => {
      const input = { child_id: "c1", started_at: "2025-06-01T20:00:00Z" };
      (offlineInsert as jest.Mock).mockResolvedValueOnce({ data: input, error: null, queued: true });

      const result = await sleepService.create(input as any);
      expect(result.id).toMatch(/^temp-/);
    });
  });

  describe("endSleep", () => {
    it("updates ended_at and quality", async () => {
      const mockData = { id: "s1", ended_at: "2025-06-02T06:00:00Z", quality: "good" };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await sleepService.endSleep("s1", "2025-06-02T06:00:00Z", "good");

      expect(chain.update).toHaveBeenCalledWith({ ended_at: "2025-06-02T06:00:00Z", quality: "good" });
      expect(chain.eq).toHaveBeenCalledWith("id", "s1");
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it("updates without quality when not provided", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: { id: "s1" }, error: null }));
      await sleepService.endSleep("s1", "2025-06-02T06:00:00Z");
      expect(chain.update).toHaveBeenCalledWith({ ended_at: "2025-06-02T06:00:00Z" });
    });
  });

  describe("remove", () => {
    it("deletes sleep log by id", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));
      await sleepService.remove("s1");
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "s1");
    });
  });
});
