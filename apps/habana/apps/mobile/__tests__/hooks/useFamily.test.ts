import { renderHook, waitFor } from "@testing-library/react-native";
import { useFamily } from "@/hooks/useFamily";
import { familyService } from "@/services/family";
import { createWrapper } from "../helpers/wrapper";

jest.mock("@/lib/supabase");
jest.mock("@/services/family");
jest.mock("@/stores/auth", () => ({
  useAuthStore: (selector: any) => selector({ session: { user: { id: "test-user" } } }),
}));

describe("useFamily", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns family and members", async () => {
    const mockData = {
      family: { id: "fam-1", name: "Gia đình Test" },
      members: [{ id: "m1", role: "owner", user_id: "test-user" }],
    };
    (familyService.getMyFamilyWithMembers as jest.Mock).mockResolvedValueOnce(mockData);

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFamily(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.family).toEqual(mockData.family);
    expect(result.current.members).toEqual(mockData.members);
  });

  it("returns null family when not found", async () => {
    (familyService.getMyFamilyWithMembers as jest.Mock).mockResolvedValueOnce(null);

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFamily(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.family).toBeNull();
    expect(result.current.members).toEqual([]);
  });

  it("joinFamily calls service and returns result", async () => {
    (familyService.getMyFamilyWithMembers as jest.Mock).mockResolvedValueOnce(null);
    (familyService.join as jest.Mock).mockResolvedValueOnce("fam-joined");

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFamily(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const joinResult = await result.current.joinFamily("ABC123");
    expect(joinResult.error).toBeNull();
    expect(familyService.join).toHaveBeenCalledWith("ABC123", "test-user");
  });

  it("joinFamily returns error message when join fails", async () => {
    (familyService.getMyFamilyWithMembers as jest.Mock).mockResolvedValueOnce(null);
    (familyService.join as jest.Mock).mockRejectedValueOnce(new Error("Mã mời không hợp lệ"));

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useFamily(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const joinResult = await result.current.joinFamily("INVALID");
    expect(joinResult.error).toBe("Mã mời không hợp lệ");
  });
});
