import { growthService } from "@/services/growth";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("growthService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getAll", () => {
    it("fetches growth records ordered by date ascending", async () => {
      const mockData = [{ id: "g1", weight: 5.5 }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await growthService.getAll("child-1");

      expect(supabase.from).toHaveBeenCalledWith("growth_records");
      expect(chain.eq).toHaveBeenCalledWith("child_id", "child-1");
      expect(chain.order).toHaveBeenCalledWith("date", { ascending: true });
      expect(result).toEqual(mockData);
    });

    it("throws on error", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: { message: "fail" } }));
      await expect(growthService.getAll("child-1")).rejects.toEqual({ message: "fail" });
    });
  });

  describe("create", () => {
    it("upserts growth record with conflict on child_id,date", async () => {
      const input = { child_id: "child-1", date: "2025-06-01", weight: 6.0, height: 60 };
      const mockData = { id: "g2", ...input };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await growthService.create(input as any);

      expect(chain.upsert).toHaveBeenCalledWith(input, { onConflict: "child_id,date" });
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });
  });

  describe("remove", () => {
    it("deletes growth record by id", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));
      await growthService.remove("g1");
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "g1");
    });
  });
});
