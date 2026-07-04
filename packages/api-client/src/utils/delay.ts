/** Simulated network latency so the mock backend feels like a real one. */
export function mockDelay(minMs = 150, maxMs = 400): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, ms));
}
