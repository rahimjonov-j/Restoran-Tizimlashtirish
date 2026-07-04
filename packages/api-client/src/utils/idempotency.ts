/**
 * Generic idempotency guard for the mock backend: if the same client-generated
 * uuid is submitted twice (e.g. an offline retry), return the original result
 * instead of mutating state again or throwing.
 */
export class IdempotencyMap<T> {
  private seen = new Map<string, T>();

  get(uuid: string): T | undefined {
    return this.seen.get(uuid);
  }

  remember(uuid: string, result: T): T {
    this.seen.set(uuid, result);
    return result;
  }
}
