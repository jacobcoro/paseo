// Share the order only. Membership stays in the host workspace registry.
export function reconcilePins(local: string[], host: string, ids: string[]) {
  const prefix = host + ":";
  const ordered = [...new Set(ids)].map((id) => prefix + id);
  let index = 0;
  const result: string[] = [];
  for (const key of local) {
    if (!key.startsWith(prefix)) result.push(key);
    else if (index < ordered.length) result.push(ordered[index++]);
  }
  return result.concat(ordered.slice(index));
}

type Invoke = (input: { seed?: string[]; save?: string[] }) => Promise<unknown>;
export function createPinSync(host: string) {
  let unsaved: string[] | undefined;
  let revision = 0;
  let busy = false;
  const extract = (keys: string[]) =>
    keys.filter((key) => key.startsWith(host + ":")).map((key) => key.slice(host.length + 1));
  return {
    drag(keys: string[]) {
      const ids = extract(keys);
      if (!ids.length) return;
      revision++;
      unsaved = ids;
    },
    async refresh(
      invoke: Invoke,
      read: () => string[],
      apply: (keys: string[]) => void,
      desktop: boolean,
    ) {
      if (busy) return;
      busy = true;
      const request = revision;
      try {
        const initial = desktop ? { seed: extract(read()) } : {};
        const output = await invoke(unsaved ? { save: unsaved } : initial);
        if (
          revision !== request ||
          !Array.isArray(output) ||
          !output.every((id) => typeof id === "string" && id.length)
        )
          return;
        unsaved = undefined;
        const current = read();
        const next = reconcilePins(current, host, output);
        if (next.length !== current.length || next.some((k, i) => current[i] !== k)) apply(next);
      } finally {
        busy = false;
      }
    },
  };
}
export const pinHost = process.env.EXPO_PUBLIC_PIN_ORDER_HOST;
export const sharedPins = pinHost ? createPinSync(pinHost) : undefined;
