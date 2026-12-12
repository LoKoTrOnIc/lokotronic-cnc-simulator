const g = globalThis as any;

if (!g.document) {
  g.document = {
    createElementNS: () => ({}),
    createElement: () => ({
      style: {},
      addEventListener() {},
      removeEventListener() {},
      getContext: () => null,
    }),
  };
}
if (!g.window) g.window = g;
