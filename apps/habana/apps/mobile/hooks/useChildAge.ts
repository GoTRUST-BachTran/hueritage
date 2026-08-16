import { differenceInMonths, differenceInDays, subWeeks } from "date-fns";

interface ChildAge {
  months: number;
  days: number;
  correctedMonths: number | null;
  label: string;
}

export function useChildAge(dob: string, gestationalWeeks?: number | null): ChildAge {
  const birthDate = new Date(dob);
  const now = new Date();

  const totalDays = differenceInDays(now, birthDate);
  const months = differenceInMonths(now, birthDate);
  const days = totalDays - months * 30; // approximate

  let correctedMonths: number | null = null;
  if (gestationalWeeks && gestationalWeeks < 37) {
    const correctedBirth = subWeeks(birthDate, gestationalWeeks - 40);
    correctedMonths = differenceInMonths(now, correctedBirth);
  }

  const label =
    months > 0
      ? `${months} tháng ${days > 0 ? `${days} ngày` : ""}`
      : `${totalDays} ngày`;

  return { months, days, correctedMonths, label: label.trim() };
}
