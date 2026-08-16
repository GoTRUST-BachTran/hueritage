import { healthService } from "@/services/health";
import { supabase, getMockChain, resetMockChain } from "@/lib/supabase";
jest.mock("@/lib/supabase");

describe("healthService", () => {
  beforeEach(() => { jest.clearAllMocks(); resetMockChain(); });

  describe("getRecords", () => {
    it("fetches health records by child_id", async () => {
      const mockData = [{ id: "h1", symptom: "Sốt" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.getRecords("c1");

      expect(chain.eq).toHaveBeenCalledWith("child_id", "c1");
      expect(chain.order).toHaveBeenCalledWith("date", { ascending: false });
      expect(result).toEqual(mockData);
    });
  });

  describe("addRecord", () => {
    it("inserts and returns health record", async () => {
      const input = { child_id: "c1", date: "2025-06-01", symptom: "Ho", severity: "mild" };
      const mockData = { id: "h2", ...input };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.addRecord(input as any);

      expect(chain.insert).toHaveBeenCalledWith(input);
      expect(result).toEqual(mockData);
    });
  });

  describe("getDoctorVisits", () => {
    it("fetches visits ordered by date desc", async () => {
      const mockData = [{ id: "dv1", doctor: "BS. Nguyễn" }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.getDoctorVisits("c1");

      expect(supabase.from).toHaveBeenCalledWith("doctor_visits");
      expect(chain.order).toHaveBeenCalledWith("visit_date", { ascending: false });
      expect(result).toEqual(mockData);
    });
  });

  describe("addDoctorVisit", () => {
    it("inserts doctor visit", async () => {
      const input = { child_id: "c1", visit_date: "2025-06-15", doctor: "BS. Trần", reason: "Khám định kỳ" };
      const mockData = { id: "dv2", ...input };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.addDoctorVisit(input as any);

      expect(chain.insert).toHaveBeenCalledWith(input);
      expect(result).toEqual(mockData);
    });
  });

  describe("getMedicines", () => {
    it("fetches active medicines only", async () => {
      const mockData = [{ id: "m1", name: "Paracetamol", is_active: true }];
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.getMedicines("c1");

      expect(chain.eq).toHaveBeenCalledWith("child_id", "c1");
      expect(chain.eq).toHaveBeenCalledWith("is_active", true);
      expect(result).toEqual(mockData);
    });
  });

  describe("logMedicine", () => {
    it("logs medicine intake", async () => {
      const mockData = { id: "ml1", child_id: "c1", medicine_id: "m1", status: "taken" };
      const chain = getMockChain();
      chain.then.mockImplementation((r: any) => r({ data: mockData, error: null }));

      const result = await healthService.logMedicine("c1", "m1", "2025-06-01", "taken" as any, "user-1");

      expect(supabase.from).toHaveBeenCalledWith("medicine_logs");
      expect(chain.insert).toHaveBeenCalledWith(
        expect.objectContaining({ child_id: "c1", medicine_id: "m1", date: "2025-06-01", status: "taken", logged_by: "user-1" })
      );
      expect(result).toEqual(mockData);
    });
  });
});
