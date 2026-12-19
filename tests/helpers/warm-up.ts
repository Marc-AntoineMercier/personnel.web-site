export const WARM_UP_TIMEOUT = 120_000;

export async function warmUp(...loaders: ReadonlyArray<() => Promise<unknown>>) {
  await Promise.all(loaders.map((load) => load()));
}
