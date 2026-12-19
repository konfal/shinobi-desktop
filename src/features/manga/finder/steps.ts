// The CLI, tests and direct queries can still request an index synchronously.
// A screen can instead yield between small batches of the identical work.
export function finish<T>(steps: Generator<void, T>): T {
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}
