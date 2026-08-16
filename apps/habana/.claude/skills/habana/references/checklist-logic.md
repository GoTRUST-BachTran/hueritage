# Daily Checklist Auto-Generation Logic

## Overview

Mỗi ngày, hệ thống tự động tạo checklist tasks cho từng bé dựa trên tuổi, lịch trình, và dữ liệu tracking.

## Generation Algorithm

```
Input: child (DOB, feeding_method, allergies, custom_routines)
Output: checklist_tasks[] cho ngày hôm nay

1. Calculate age_months = differenceInMonths(today, child.dob)
2. Generate FEEDING tasks based on age + feeding_method
3. Generate SLEEP tasks based on age
4. Generate SUPPLEMENT tasks based on supplement schedule
5. Generate VACCINATION reminders if due
6. Generate MILESTONE reminders if age matches
7. Generate CUSTOM tasks from parent's routine-setup
8. Sort by suggested_time
```

## Task Templates by Age

### Feeding Tasks

```typescript
function generateFeedingTasks(ageMonths: number, feedingMethod: string): Task[] {
  if (ageMonths < 6) {
    // 0-6 months: breast/bottle only
    const count = ageMonths < 3 ? 8 : 6;
    return Array.from({ length: count }, (_, i) => ({
      type: 'feeding',
      subtype: feedingMethod, // breast | bottle | mixed
      title: feedingMethod === 'breast' ? 'Cho bé bú' : 'Cho bé uống sữa',
      suggested_time: calculateFeedingTime(i, count),
      auto_log: true, // Hoàn thành → tạo feeding_log
    }));
  }

  if (ageMonths < 12) {
    // 6-12 months: milk + solids
    return [
      ...generateMilkTasks(4), // 4 lần sữa
      ...generateSolidTasks(ageMonths < 8 ? 2 : 3), // 2-3 lần ăn dặm
    ];
  }

  // 12-36 months: meals + optional milk
  return [
    { type: 'feeding', subtype: 'solid', title: 'Bữa sáng', suggested_time: '07:00' },
    { type: 'feeding', subtype: 'solid', title: 'Bữa trưa', suggested_time: '11:30' },
    { type: 'feeding', subtype: 'snack', title: 'Bữa phụ chiều', suggested_time: '15:00' },
    { type: 'feeding', subtype: 'solid', title: 'Bữa tối', suggested_time: '18:00' },
    ...(ageMonths < 24 ? [
      { type: 'feeding', subtype: 'milk', title: 'Sữa trước ngủ', suggested_time: '20:00' },
    ] : []),
  ];
}
```

### Sleep Tasks

```typescript
function generateSleepTasks(ageMonths: number): Task[] {
  if (ageMonths < 4) {
    // 0-4 months: 4-5 naps + nighttime
    return [
      { type: 'sleep', title: 'Giấc ngủ đêm', suggested_time: '19:00', duration_hint: '8-10h' },
      { type: 'sleep', title: 'Giấc ngủ sáng 1', suggested_time: '08:30', duration_hint: '1-2h' },
      { type: 'sleep', title: 'Giấc ngủ sáng 2', suggested_time: '11:00', duration_hint: '1-2h' },
      { type: 'sleep', title: 'Giấc ngủ chiều', suggested_time: '14:00', duration_hint: '1-2h' },
      { type: 'sleep', title: 'Giấc ngủ muộn', suggested_time: '17:00', duration_hint: '30-45m' },
    ];
  }

  if (ageMonths < 12) {
    // 4-12 months: 2-3 naps
    return [
      { type: 'sleep', title: 'Giấc ngủ đêm', suggested_time: '19:00', duration_hint: '10-12h' },
      { type: 'sleep', title: 'Giấc ngủ sáng', suggested_time: '09:00', duration_hint: '1-1.5h' },
      { type: 'sleep', title: 'Giấc ngủ chiều', suggested_time: '13:00', duration_hint: '1.5-2h' },
      ...(ageMonths < 8 ? [
        { type: 'sleep', title: 'Giấc ngủ muộn', suggested_time: '16:30', duration_hint: '30-45m' },
      ] : []),
    ];
  }

  if (ageMonths < 18) {
    // 12-18 months: 1-2 naps
    return [
      { type: 'sleep', title: 'Giấc ngủ đêm', suggested_time: '19:30', duration_hint: '10-12h' },
      { type: 'sleep', title: 'Giấc ngủ trưa', suggested_time: '12:00', duration_hint: '1.5-2.5h' },
    ];
  }

  // 18-36 months: 1 nap
  return [
    { type: 'sleep', title: 'Giấc ngủ đêm', suggested_time: '20:00', duration_hint: '10-11h' },
    { type: 'sleep', title: 'Giấc ngủ trưa', suggested_time: '12:30', duration_hint: '1-2h' },
  ];
}
```

### Supplement Tasks

```typescript
function generateSupplementTasks(ageMonths: number, childSupplements: Supplement[]): Task[] {
  const tasks: Task[] = [];

  // Vitamin D: 400 IU/ngày từ sơ sinh
  if (childSupplements.find(s => s.type === 'vitamin_d')) {
    tasks.push({
      type: 'supplement',
      title: 'Vitamin D (400 IU)',
      suggested_time: '08:00',
      auto_log: true,
    });
  }

  // Sắt: từ 4-6 tháng nếu bú mẹ hoàn toàn
  if (ageMonths >= 4 && childSupplements.find(s => s.type === 'iron')) {
    tasks.push({
      type: 'supplement',
      title: 'Bổ sung sắt',
      suggested_time: '09:00',
      auto_log: true,
    });
  }

  // Custom supplements
  childSupplements
    .filter(s => !['vitamin_d', 'iron'].includes(s.type))
    .forEach(s => {
      tasks.push({
        type: 'supplement',
        title: s.name,
        suggested_time: s.preferred_time || '08:00',
        auto_log: true,
      });
    });

  return tasks;
}
```

### Vaccination Reminders

```typescript
function generateVaccinationReminders(ageMonths: number, records: VaccinationRecord[]): Task[] {
  const due = getVaccinesDue(ageMonths, records);
  return due.map(vaccine => ({
    type: 'vaccination',
    title: `Nhắc tiêm: ${vaccine.name}`,
    description: `Lịch tiêm chủng: ${vaccine.description}`,
    priority: 'high',
    auto_log: false, // Phải xác nhận thủ công
  }));
}
```

## Completion Flow

```
User taps "Hoàn thành" on checklist task
  ↓
IF task.auto_log = true:
  → Auto-create corresponding log (feeding_log, sleep_log, supplement_log)
  → Open quick-edit modal for details (duration, amount, notes)
  ↓
IF task.auto_log = false:
  → Mark as completed
  → Show confirmation
  ↓
Update checklist_completions table
Update today's progress counter (e.g., "8/12 hoàn thành")
```

## Progress Tracking

```typescript
function calculateDayProgress(tasks: Task[], completions: Completion[]): DayProgress {
  const total = tasks.length;
  const completed = completions.length;
  const percentage = Math.round((completed / total) * 100);

  return {
    total,
    completed,
    percentage,
    streak: calculateStreak(/* previous days */),
    missedCritical: tasks.filter(t =>
      t.priority === 'high' && !completions.find(c => c.task_id === t.id)
    ),
  };
}
```
