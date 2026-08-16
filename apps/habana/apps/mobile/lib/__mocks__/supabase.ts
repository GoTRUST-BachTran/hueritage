// Reusable mock chain — all methods return the same chain instance
// Tests can override `.then` to control resolved values
export function createMockChain() {
  const chain: any = {};
  const methods = [
    "select", "insert", "update", "upsert", "delete",
    "eq", "neq", "gte", "lte", "in", "is", "or",
    "order", "limit", "range", "single", "maybeSingle", "match",
  ];
  for (const m of methods) {
    chain[m] = jest.fn().mockReturnValue(chain);
  }
  // Default: resolve with empty data
  chain.then = jest.fn((resolve: any) => resolve({ data: [], error: null }));
  return chain;
}

// Shared chain instance — reset per test via beforeEach + jest.clearAllMocks()
let _chain = createMockChain();

export const supabase = {
  from: jest.fn(() => _chain),
  auth: {
    getSession: jest.fn().mockResolvedValue({
      data: { session: { user: { id: "test-user-id" } } },
      error: null,
    }),
    onAuthStateChange: jest.fn(() => ({
      data: { subscription: { unsubscribe: jest.fn() } },
    })),
    signInWithOtp: jest.fn().mockResolvedValue({ data: {}, error: null }),
    verifyOtp: jest.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    startAutoRefresh: jest.fn(),
    stopAutoRefresh: jest.fn(),
  },
  storage: {
    from: jest.fn(() => ({
      upload: jest.fn().mockResolvedValue({ data: { path: "test.jpg" }, error: null }),
      getPublicUrl: jest.fn(() => ({ data: { publicUrl: "https://test.com/test.jpg" } })),
    })),
  },
  channel: jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn(),
  })),
  removeChannel: jest.fn(),
};

// Helper to get current chain and reset it for next test
export function getMockChain() {
  return _chain;
}

export function resetMockChain() {
  _chain = createMockChain();
  (supabase.from as jest.Mock).mockReturnValue(_chain);
}
