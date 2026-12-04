export const SNAPSHOT_TTL_MS = 6 * 60 * 60 * 1000; // the tables refresh at most daily
export const SNAPSHOT_RETRY_MS = 15 * 60 * 1000;

export interface SnapshotOptions {
  ttlMs?: number;
  retryMs?: number;
  now?: () => number;
}

/**
 * Holds a whole table in memory so request traffic never reaches the database:
 * Neon bills every awake minute, so per-request reads cost compute all month.
 *
 * Only the first call waits for the load. An expired snapshot is served as is
 * while one background reload runs. A failed load keeps the old data and is not
 * retried before `retryMs`. Returns undefined if nothing has ever loaded.
 */
export function createSnapshot<T>(label: string, load: () => Promise<T>, options: SnapshotOptions = {}) {
  const { ttlMs = SNAPSHOT_TTL_MS, retryMs = SNAPSHOT_RETRY_MS, now = Date.now } = options;
  let data: T | undefined;
  let nextLoadAt = 0;
  let pending: Promise<void> | null = null;

  const reload = () =>
    (pending ??= load()
      .then((loaded) => {
        data = loaded;
        nextLoadAt = now() + ttlMs;
      })
      .catch((error: any) => {
        nextLoadAt = now() + retryMs;
        console.error(`[snapshot] ${label} load failed:`, error?.message);
      })
      .finally(() => {
        pending = null;
      }));

  return async (): Promise<T | undefined> => {
    if (now() >= nextLoadAt) reload();
    if (data === undefined && pending) await pending;
    return data;
  };
}
