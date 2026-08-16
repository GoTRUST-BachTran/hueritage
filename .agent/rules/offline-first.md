# Offline-First cho Mobile

> Áp dụng: HaBaNa (React Native + Expo)

## Nguyên tắc

App HaBaNa phải hoạt động được khi **không có mạng** cho các tính năng quan trọng. Mẹ bỉm sữa cần xem thông tin bé bất cứ lúc nào.

## Tính năng PHẢI hoạt động offline

- Xem thông tin trẻ (profile, ảnh đã cache)
- Xem lịch sử tăng trưởng (cân nặng, chiều cao)
- Xem lịch tiêm chủng đã lưu
- Ghi nhật ký (feeding, sleep, diaper) — lưu local, sync sau
- Xem ghi chú/mẹo đã cache

## Stack kỹ thuật

### TanStack Query — Cache layer

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,      // 5 phút
      gcTime: 24 * 60 * 60 * 1000,   // Cache 24 giờ
      networkMode: 'offlineFirst',     // Ưu tiên cache
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});
```

### AsyncStorage — Persistence

```typescript
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'habana-query-cache',
});

// Wrap app với PersistQueryClientProvider
```

### Offline Mutations — Queue & Sync

```typescript
// Mutations offline được queue lại
const mutation = useMutation({
  mutationFn: createGrowthRecord,
  onMutate: async (newRecord) => {
    // Optimistic update cache
    queryClient.setQueryData(['growth', childId], (old) => [...old, newRecord]);
  },
  retry: 3,
});
```

## Xử lý conflict

Khi sync dữ liệu offline lên server:

1. **Last-write-wins** cho dữ liệu đơn giản (profile update).
2. **Append-only** cho log entries (feeding, sleep, diaper) — không conflict.
3. **Timestamp-based merge** cho dữ liệu có thể edit từ nhiều thiết bị.

```typescript
// Mỗi record offline phải có:
interface OfflineRecord {
  id: string;           // UUID tạo client-side
  created_at: string;   // ISO timestamp lúc tạo
  synced: boolean;      // false khi offline
}
```

## Network Status

```typescript
import NetInfo from '@react-native-community/netinfo';

// Hiển thị banner khi offline
// Auto-trigger sync khi online trở lại
NetInfo.addEventListener((state) => {
  if (state.isConnected) {
    queryClient.resumePausedMutations();
    queryClient.invalidateQueries();
  }
});
```
