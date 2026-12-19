/** Serialize async writes per save key so a delayed draft cannot replace a newer report. */
export function orderedWriter(
  write: (key: string, value: string) => unknown,
  notify: (s: 'saving' | 'saved' | 'failed') => void,
) {
  let pending = Promise.resolve();
  let latest = 0;
  return (key: string, value: string) => {
    const id = ++latest;
    notify('saving');
    pending = pending.then(async () => {
      try {
        await write(key, value);
        if (id === latest) notify('saved');
      } catch {
        if (id === latest) notify('failed');
      }
    });
    return pending;
  };
}
