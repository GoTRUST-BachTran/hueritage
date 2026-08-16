import { shoppingListService } from "@/services/shoppingList";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("shoppingListService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getAll", () => {
    it("fetches shopping lists by family_id", async () => {
      const mockData = [{ id: "sl1", title: "Sữa & bỉm" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await shoppingListService.getAll("fam-1");

      expect(supabase.from).toHaveBeenCalledWith("shopping_lists");
      expect(chain.eq).toHaveBeenCalledWith("family_id", "fam-1");
      expect(chain.order).toHaveBeenCalledWith("created_at", { ascending: false });
      expect(result).toEqual(mockData);
    });
  });

  describe("create", () => {
    it("creates list with title and items", async () => {
      const items = [{ name: "Sữa", quantity: 2, checked: false }];
      const mockData = { id: "sl2", family_id: "fam-1", title: "Tháng 3", items };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await shoppingListService.create("fam-1", "Tháng 3", items as any);

      expect(chain.insert).toHaveBeenCalledWith({ family_id: "fam-1", title: "Tháng 3", items });
      expect(result).toEqual(mockData);
    });

    it("creates list with defaults when no title/items", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: { id: "sl3" }, error: null }));
      await shoppingListService.create("fam-1");
      expect(chain.insert).toHaveBeenCalledWith({ family_id: "fam-1", title: null, items: [] });
    });
  });

  describe("updateItems", () => {
    it("updates items array for a list", async () => {
      const items = [{ name: "Bỉm", quantity: 1, checked: true }];
      const mockData = { id: "sl1", items };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await shoppingListService.updateItems("sl1", items as any);

      expect(chain.update).toHaveBeenCalledWith({ items });
      expect(chain.eq).toHaveBeenCalledWith("id", "sl1");
      expect(result).toEqual(mockData);
    });
  });

  describe("remove", () => {
    it("deletes shopping list by id", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));
      await shoppingListService.remove("sl1");
      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "sl1");
    });
  });
});
