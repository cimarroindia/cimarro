/**
 * Simulates realistic network latency (300-600ms) for mock service calls.
 */
export function simulateLatency(minMs = 300, maxMs = 600): Promise<void> {
  const duration = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, duration));
}
