import { renderHook, waitFor } from "@testing-library/react-native";
import { useChildren } from "@/hooks/useChildren";
import { childrenService } from "@/services/children";
import { createWrapper } from "../helpers/wrapper";

jest.mock("@/lib/supabase");
jest.mock("@/services/children");

const mockSetActiveChild = jest.fn();
let mockActiveChildId: string | null = null;

jest.mock("@/stores/child", () => ({
  useChildStore: (selector?: any) => {
    const state = { activeChildId: mockActiveChildId, setActiveChild: mockSetActiveChild };
    return selector ? selector(state) : state;
  },
}));

jest.mock("@/hooks/useFamily", () => ({
  useFamily: () => ({
    family: { id: "fam-1", name: "Test Family" },
    members: [],
    isLoading: false,
  }),
}));

describe("useChildren", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockActiveChildId = null;
  });

  it("returns children list from service", async () => {
    const mockChildren = [
      { id: "c1", name: "Bé A", date_of_birth: "2025-01-01" },
      { id: "c2", name: "Bé B", date_of_birth: "2025-06-01" },
    ];
    (childrenService.getByFamily as jest.Mock).mockResolvedValueOnce(mockChildren);

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useChildren(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.children).toEqual(mockChildren);
  });

  it("auto-selects first child when none active", async () => {
    const mockChildren = [{ id: "c1", name: "Bé A" }];
    (childrenService.getByFamily as jest.Mock).mockResolvedValueOnce(mockChildren);

    const { wrapper } = createWrapper();
    renderHook(() => useChildren(), { wrapper });

    await waitFor(() => {
      expect(mockSetActiveChild).toHaveBeenCalledWith("c1");
    });
  });

  it("returns activeChild matching activeChildId", async () => {
    mockActiveChildId = "c2";
    const mockChildren = [
      { id: "c1", name: "Bé A" },
      { id: "c2", name: "Bé B" },
    ];
    (childrenService.getByFamily as jest.Mock).mockResolvedValueOnce(mockChildren);

    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useChildren(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.activeChild).toEqual({ id: "c2", name: "Bé B" });
  });
});
