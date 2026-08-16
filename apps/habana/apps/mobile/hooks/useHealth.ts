import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { healthService } from "@/services/health";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/auth";
import { format } from "date-fns";
import type { Severity, MedicineFrequency } from "@/lib/database.types";

interface AddHealthInput {
  date?: string;
  symptoms?: string[];
  temperature_c?: number;
  severity?: Severity;
  notes?: string;
}

interface AddDoctorVisitInput {
  visit_date: string;
  doctor_name?: string;
  facility?: string;
  reason?: string;
  diagnosis?: string;
  prescription?: string;
  follow_up_date?: string;
  notes?: string;
}

interface AddMedicineInput {
  name: string;
  dosage?: string;
  frequency: MedicineFrequency;
  start_date: string;
  end_date?: string;
  doctor_visit_id?: string;
  notes?: string;
}

export function useHealth(childId: string | null) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const qc = useQueryClient();

  const recordsQuery = useQuery({
    queryKey: queryKeys.health.records(childId!),
    queryFn: () => healthService.getRecords(childId!),
    enabled: !!childId,
  });

  const doctorsQuery = useQuery({
    queryKey: queryKeys.health.doctors(childId!),
    queryFn: () => healthService.getDoctorVisits(childId!),
    enabled: !!childId,
  });

  const medicinesQuery = useQuery({
    queryKey: queryKeys.health.medicines(childId!),
    queryFn: () => healthService.getMedicines(childId!),
    enabled: !!childId,
  });

  const healthRecords = recordsQuery.data ?? [];
  const doctorVisits = doctorsQuery.data ?? [];
  const medicines = medicinesQuery.data ?? [];

  const addHealthMutation = useMutation({
    mutationFn: (input: AddHealthInput) =>
      healthService.addRecord({
        child_id: childId!,
        logged_by: userId!,
        date: input.date ?? new Date().toISOString(),
        symptoms: input.symptoms ?? null,
        temperature_c: input.temperature_c ?? null,
        severity: input.severity ?? null,
        notes: input.notes ?? null,
      } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.health.records(childId!) });
    },
  });

  const addVisitMutation = useMutation({
    mutationFn: (input: AddDoctorVisitInput) =>
      healthService.addDoctorVisit({
        child_id: childId!,
        visit_date: input.visit_date,
        doctor_name: input.doctor_name ?? null,
        facility: input.facility ?? null,
        reason: input.reason ?? null,
        diagnosis: input.diagnosis ?? null,
        prescription: input.prescription ?? null,
        follow_up_date: input.follow_up_date ?? null,
        notes: input.notes ?? null,
      } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.health.doctors(childId!) });
    },
  });

  const addHealthRecord = async (input: AddHealthInput) => {
    try {
      const data = await addHealthMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteHealthRecord = async (id: string) => {
    try {
      const { error } = await (await import("@/lib/supabase")).supabase.from("health_records").delete().eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.health.records(childId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const addDoctorVisit = async (input: AddDoctorVisitInput) => {
    try {
      const data = await addVisitMutation.mutateAsync(input);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const deleteDoctorVisit = async (id: string) => {
    try {
      const { error } = await (await import("@/lib/supabase")).supabase.from("doctor_visits").delete().eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.health.doctors(childId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const addMedicine = async (input: AddMedicineInput) => {
    try {
      const { supabase } = await import("@/lib/supabase");
      const { data, error } = await supabase
        .from("medicines")
        .insert({
          child_id: childId!,
          name: input.name,
          dosage: input.dosage ?? null,
          frequency: input.frequency,
          start_date: input.start_date,
          end_date: input.end_date ?? null,
          is_active: true,
          doctor_visit_id: input.doctor_visit_id ?? null,
          notes: input.notes ?? null,
        })
        .select()
        .single();
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.health.medicines(childId!) });
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const stopMedicine = async (id: string) => {
    try {
      const { supabase } = await import("@/lib/supabase");
      const { error } = await supabase
        .from("medicines")
        .update({ is_active: false, end_date: format(new Date(), "yyyy-MM-dd") })
        .eq("id", id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: queryKeys.health.medicines(childId!) });
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const activeMedicines = medicines.filter((m) => m.is_active);
  const upcomingVisits = doctorVisits.filter(
    (v) => v.follow_up_date && v.follow_up_date >= format(new Date(), "yyyy-MM-dd")
  );

  return {
    healthRecords,
    doctorVisits,
    medicines,
    activeMedicines,
    upcomingVisits,
    isLoading: recordsQuery.isLoading,
    addHealthRecord,
    deleteHealthRecord,
    addDoctorVisit,
    deleteDoctorVisit,
    addMedicine,
    stopMedicine,
    refetch: () => {
      recordsQuery.refetch();
      doctorsQuery.refetch();
      medicinesQuery.refetch();
    },
  };
}
