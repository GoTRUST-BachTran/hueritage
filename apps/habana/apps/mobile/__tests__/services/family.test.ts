import { familyService } from "@/services/family";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("familyService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getMyFamilyWithMembers", () => {
    it("returns null when user has no family", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: { message: "not found" } }));

      const result = await familyService.getMyFamilyWithMembers("user-1");
      expect(result).toBeNull();
    });

    it("returns family + members when found", async () => {
      let callCount = 0;
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => {
        callCount++;
        if (callCount === 1) return r({ data: { family_id: "fam-1" }, error: null }); // member lookup
        if (callCount === 2) return r({ data: { id: "fam-1", name: "Gia đình A" }, error: null }); // family
        return r({ data: [{ id: "m1", role: "owner" }], error: null }); // members
      });

      const result = await familyService.getMyFamilyWithMembers("user-1");

      expect(result).toEqual({
        family: { id: "fam-1", name: "Gia đình A" },
        members: [{ id: "m1", role: "owner" }],
      });
    });
  });

  describe("create", () => {
    it("creates family and adds owner member", async () => {
      let callCount = 0;
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => {
        callCount++;
        if (callCount === 1) return r({ data: { id: "fam-new", name: "Gia đình B" }, error: null });
        return r({ data: null, error: null });
      });

      const result = await familyService.create("Gia đình B", "user-1");

      expect(result).toEqual({ id: "fam-new", name: "Gia đình B" });
    });

    it("throws when family insert fails", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: { message: "dup" } }));

      await expect(familyService.create("Test", "user-1")).rejects.toEqual({ message: "dup" });
    });
  });

  describe("join", () => {
    it("joins family with invite code", async () => {
      let callCount = 0;
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => {
        callCount++;
        if (callCount === 1) return r({ data: { id: "fam-1" }, error: null });
        return r({ data: null, error: null });
      });

      const result = await familyService.join("ABC12345", "user-2");

      expect(chain.eq).toHaveBeenCalledWith("invite_code", "ABC12345");
      expect(result).toBe("fam-1");
    });

    it("throws when invite code not found", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await expect(familyService.join("INVALID", "user-2")).rejects.toThrow("Mã mời không hợp lệ");
    });
  });

  describe("updateName", () => {
    it("updates family name", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await familyService.updateName("fam-1", "Gia đình mới");

      expect(chain.update).toHaveBeenCalledWith({ name: "Gia đình mới" });
      expect(chain.eq).toHaveBeenCalledWith("id", "fam-1");
    });
  });

  describe("generateInviteCode", () => {
    it("generates 8-char code and updates family", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      const code = await familyService.generateInviteCode("fam-1");

      expect(code).toHaveLength(8);
      expect(code).toMatch(/^[A-Z2-9]+$/);
      expect(chain.update).toHaveBeenCalled();
    });
  });

  describe("removeMember", () => {
    it("deletes family member", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await familyService.removeMember("m1");

      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "m1");
    });
  });
});
