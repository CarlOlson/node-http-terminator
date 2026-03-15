export function defer(fn: () => any) {
  let disposed = false;
  return {
    [Symbol.dispose]() {
      if (disposed) throw new Error("already disposed");
      disposed = true;
      return fn();
    },
    async [Symbol.asyncDispose]() {
      if (disposed) throw new Error("already disposed");
      disposed = true;
      return await fn();
    },
  };
}

export async function waitFor(fn: (_: any) => void) {
  const { promise, resolve } = Promise.withResolvers();
  fn(resolve);
  return await promise;
}
