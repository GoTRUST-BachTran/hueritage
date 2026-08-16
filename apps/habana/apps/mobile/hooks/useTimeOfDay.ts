export function useTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

const greetings = {
  morning: "Chào buổi sáng",
  afternoon: "Chào buổi chiều",
  evening: "Chào buổi tối",
  night: "Chào buổi tối",
} as const;

export function useGreeting(name: string) {
  const time = useTimeOfDay();
  return `${greetings[time]}, ${name}!`;
}
