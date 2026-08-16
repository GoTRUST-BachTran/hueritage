import { childrenService } from "@/services/children";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("childrenService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetMockChain();
  });

  describe("getByFamily", () => {
    it("queries children by family_id ordered by dob", async () => {
      const mockData = [{ id: "c1", name: "Bé A" }];
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: mockData, error: null }));

      const result = await childrenService.getByFamily("fam-1");

      expect(supabase.from).toHaveBeenCalledWith("children");
      expect(chain.select).toHaveBeenCalledWith("*");
      expect(chain.eq).toHaveBeenCalledWith("family_id", "fam-1");
      expect(chain.order).toHaveBeenCalledWith("date_of_birth", { ascending: true });
      expect(result).toEqual(mockData);
    });

    it("throws on error", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: null, error: { message: "fail" } }));

      await expect(childrenService.getByFamily("fam-1")).rejects.toEqual({ message: "fail" });
    });
  });

  describe("create", () => {
    it("inserts and returns created child", async () => {
      const input = { name: "Bé B", family_id: "fam-1", date_of_birth: "2025-01-01", gender: "female" };
      const mockData = { id: "c2", ...input };
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: mockData, error: null }));

      const result = await childrenService.create(input as any);

      expect(chain.insert).toHaveBeenCalledWith(input);
      expect(chain.select).toHaveBeenCalled();
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });
  });

  describe("update", () => {
    it("updates and returns updated child", async () => {
      const updates = { name: "Bé B Updated" };
      const mockData = { id: "c2", ...updates };
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: mockData, error: null }));

      const result = await childrenService.update("c2", updates);

      expect(chain.update).toHaveBeenCalledWith(updates);
      expect(chain.eq).toHaveBeenCalledWith("id", "c2");
      expect(result).toEqual(mockData);
    });
  });

  describe("remove", () => {
    it("deletes child by id", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: null, error: null }));

      await childrenService.remove("c2");

      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "c2");
    });

    it("throws on delete error", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((resolve: any) => resolve({ data: null, error: { message: "fk violation" } }));

      await expect(childrenService.remove("c2")).rejects.toEqual({ message: "fk violation" });
    });
  });
});
