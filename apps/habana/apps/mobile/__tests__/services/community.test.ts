import { communityService } from "@/services/community";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("communityService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getQuestions", () => {
    it("fetches paginated questions with profiles", async () => {
      const mockData = [{ id: "q1", title: "Bé hay quấy khóc?" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null, count: 1 }));

      const result = await communityService.getQuestions(0, 20);

      expect(chain.select).toHaveBeenCalledWith(
        "*, profiles!questions_author_id_fkey(id, display_name, avatar_url)",
        { count: "exact" }
      );
      expect(chain.eq).toHaveBeenCalledWith("is_closed", false);
      expect(result).toEqual({ data: mockData, total: 1, page: 0 });
    });
  });

  describe("getDetail", () => {
    it("fetches question with answers and profiles", async () => {
      const mockData = { id: "q1", title: "Test", answers: [] };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await communityService.getDetail("q1");

      expect(chain.eq).toHaveBeenCalledWith("id", "q1");
      expect(chain.single).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });
  });

  describe("ask", () => {
    it("creates a new question", async () => {
      const input = { author_id: "u1", title: "Câu hỏi test", body: "Nội dung", tags: ["sức khoẻ"] };
      const mockData = { id: "q2", ...input };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await communityService.ask(input);

      expect(chain.insert).toHaveBeenCalledWith(input);
      expect(result).toEqual(mockData);
    });
  });

  describe("answer", () => {
    it("creates an answer for a question", async () => {
      const mockData = { id: "a1", question_id: "q1", body: "Trả lời" };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await communityService.answer("q1", "u1", "Trả lời");

      expect(chain.insert).toHaveBeenCalledWith({
        question_id: "q1", author_id: "u1", body: "Trả lời", is_ai: false,
      });
      expect(result).toEqual(mockData);
    });
  });

  describe("vote", () => {
    it("upserts a vote", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await communityService.vote("a1", "u1", 1);

      expect(chain.upsert).toHaveBeenCalledWith(
        { answer_id: "a1", user_id: "u1", value: 1 },
        { onConflict: "user_id,answer_id" }
      );
    });
  });

  describe("bookmark / removeBookmark", () => {
    it("upserts a bookmark", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await communityService.bookmark("q1", "u1");

      expect(chain.upsert).toHaveBeenCalledWith(
        { question_id: "q1", user_id: "u1" },
        { onConflict: "user_id,question_id" }
      );
    });

    it("deletes a bookmark", async () => {
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: null, error: null }));

      await communityService.removeBookmark("q1", "u1");

      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("question_id", "q1");
      expect(chain.eq).toHaveBeenCalledWith("user_id", "u1");
    });
  });
});
